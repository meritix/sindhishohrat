import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { UserProfile, PostItem } from '@ss/shared';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async people(q: string, limit: number): Promise<UserProfile[]> {
    if (!q.trim()) return [];
    const users = await this.prisma.user.findMany({
      where: {
        OR: [
          { firstName: { contains: q, mode: 'insensitive' } },
          { lastName: { contains: q, mode: 'insensitive' } },
          { headline: { contains: q, mode: 'insensitive' } },
        ],
      },
      take: Math.min(limit, 50),
      orderBy: { createdAt: 'desc' },
    });
    return users.map(this.toProfile);
  }

  async posts(userId: string, q: string, limit: number): Promise<PostItem[]> {
    if (!q.trim()) return [];
    const rows = await this.prisma.post.findMany({
      where: { content: { contains: q, mode: 'insensitive' } },
      take: Math.min(limit, 50),
      orderBy: { createdAt: 'desc' },
      include: {
        author: true,
        likes: { where: { userId }, select: { id: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });
    return rows.map((p) => ({
      id: p.id,
      content: p.content,
      createdAt: p.createdAt.toISOString(),
      author: this.toProfile(p.author),
      likesCount: p._count.likes,
      commentsCount: p._count.comments,
      likedByMe: p.likes.length > 0,
    }));
  }

  private toProfile(u: { id: string; email: string; firstName: string; lastName: string; headline: string | null; about: string | null; avatarUrl: string | null; createdAt: Date }): UserProfile {
    return { id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName, headline: u.headline, about: u.about, avatarUrl: u.avatarUrl, createdAt: u.createdAt.toISOString() };
  }
}
