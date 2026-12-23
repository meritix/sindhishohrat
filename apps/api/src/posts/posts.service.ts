import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { NotificationsService } from '../notifications/notifications.service';
import type { CreatePostDto } from './dto/create-post.dto';
import type { CreateCommentDto } from './dto/create-comment.dto';
import type { PostItem, CommentItem, FeedResponse, LikeResult, UserProfile } from '@ss/shared';

const FEED_TTL = 30; // seconds

@Injectable()
export class PostsService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private notifications: NotificationsService,
  ) {}

  async createPost(userId: string, dto: CreatePostDto): Promise<PostItem> {
    const post = await this.prisma.post.create({
      data: { authorId: userId, content: dto.content },
      include: { author: true, _count: { select: { likes: true, comments: true } } },
    });
    // Invalidate caller's feed first page
    await this.redis.del(`feed:${userId}:`);
    return this.toPostItem(post, userId, false);
  }

  async getFeed(userId: string, cursor?: string, limit = 10): Promise<FeedResponse> {
    const cacheKey = `feed:${userId}:${cursor ?? ''}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached) as FeedResponse;

    const authorIds = await this.getNetworkIds(userId);

    const rows = await this.prisma.post.findMany({
      where: { authorId: { in: authorIds } },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      include: {
        author: true,
        likes: { where: { userId }, select: { id: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    const hasMore = rows.length > limit;
    const posts = rows.slice(0, limit);
    const nextCursor = hasMore ? posts[posts.length - 1].id : null;
    const result: FeedResponse = {
      posts: posts.map((p) => this.toPostItem(p, userId, p.likes.length > 0)),
      nextCursor,
    };
    await this.redis.set(cacheKey, JSON.stringify(result), FEED_TTL);
    return result;
  }

  async getComments(postId: string): Promise<CommentItem[]> {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException({ code: 'NOT_FOUND', message: 'Post not found' });
    const comments = await this.prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: 'asc' },
      include: { user: true },
    });
    return comments.map((c) => this.toCommentItem(c));
  }

  async deletePost(userId: string, postId: string): Promise<void> {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException({ code: 'NOT_FOUND', message: 'Post not found' });
    if (post.authorId !== userId) throw new ForbiddenException({ code: 'FORBIDDEN', message: 'Not your post' });
    await this.prisma.post.delete({ where: { id: postId } });
    await this.redis.del(`feed:${userId}:`);
  }

  async toggleLike(userId: string, postId: string): Promise<LikeResult> {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException({ code: 'NOT_FOUND', message: 'Post not found' });

    const existing = await this.prisma.like.findUnique({
      where: { userId_postId: { userId, postId } },
    });

    if (existing) {
      await this.prisma.like.delete({ where: { userId_postId: { userId, postId } } });
    } else {
      await this.prisma.like.create({ data: { userId, postId } });
      // notify post author (fetch liker name)
      const liker = await this.prisma.user.findUnique({ where: { id: userId } });
      if (liker) {
        void this.notifications.create({
          userId: post.authorId,
          actorId: userId,
          type: 'POST_LIKE',
          entityId: postId,
          body: `${liker.firstName} ${liker.lastName} liked your post`,
        });
      }
    }
    const likesCount = await this.prisma.like.count({ where: { postId } });
    return { liked: !existing, likesCount };
  }

  async addComment(userId: string, postId: string, dto: CreateCommentDto): Promise<CommentItem> {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException({ code: 'NOT_FOUND', message: 'Post not found' });
    const comment = await this.prisma.comment.create({
      data: { userId, postId, content: dto.content },
      include: { user: true },
    });
    void this.notifications.create({
      userId: post.authorId,
      actorId: userId,
      type: 'POST_COMMENT',
      entityId: postId,
      body: `${comment.user.firstName} ${comment.user.lastName} commented on your post`,
    });
    return this.toCommentItem(comment);
  }

  async deleteComment(userId: string, postId: string, commentId: string): Promise<void> {
    const comment = await this.prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment || comment.postId !== postId)
      throw new NotFoundException({ code: 'NOT_FOUND', message: 'Comment not found' });
    if (comment.userId !== userId)
      throw new ForbiddenException({ code: 'FORBIDDEN', message: 'Not your comment' });
    await this.prisma.comment.delete({ where: { id: commentId } });
  }

  // --- helpers ---
  private async getNetworkIds(userId: string): Promise<string[]> {
    const conns = await this.prisma.connection.findMany({
      where: { status: 'ACCEPTED', OR: [{ senderId: userId }, { receiverId: userId }] },
      select: { senderId: true, receiverId: true },
    });
    const ids = new Set([userId]);
    for (const c of conns) { ids.add(c.senderId); ids.add(c.receiverId); }
    return [...ids];
  }

  private toProfile(u: { id: string; email: string; firstName: string; lastName: string; headline: string | null; about: string | null; avatarUrl: string | null; createdAt: Date }): UserProfile {
    return { id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName, headline: u.headline, about: u.about, avatarUrl: u.avatarUrl, createdAt: u.createdAt.toISOString() };
  }

  private toPostItem(
    p: { id: string; content: string; createdAt: Date; author: Parameters<PostsService['toProfile']>[0]; _count: { likes: number; comments: number } },
    _userId: string,
    likedByMe: boolean,
  ): PostItem {
    return { id: p.id, content: p.content, createdAt: p.createdAt.toISOString(), author: this.toProfile(p.author), likesCount: p._count.likes, commentsCount: p._count.comments, likedByMe };
  }

  private toCommentItem(c: { id: string; content: string; createdAt: Date; user: Parameters<PostsService['toProfile']>[0] }): CommentItem {
    return { id: c.id, content: c.content, createdAt: c.createdAt.toISOString(), author: this.toProfile(c.user) };
  }
}
