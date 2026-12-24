import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGroupDto, CreateGroupPostDto } from './dto/group.dto';

const MEMBER_USER = { id: true, firstName: true, lastName: true, avatarUrl: true, headline: true };

const GROUP_SELECT = {
  id: true, name: true, description: true, type: true, coverUrl: true, isPrivate: true,
  createdAt: true, updatedAt: true,
  createdBy: { select: { id: true, firstName: true, lastName: true } },
  _count: { select: { members: true, posts: true } },
};

const POST_SELECT = {
  id: true, content: true, createdAt: true, updatedAt: true,
  author: { select: MEMBER_USER },
};

@Injectable()
export class GroupsService {
  constructor(private prisma: PrismaService) {}

  async list(type?: string, cursor?: string, limit = 20) {
    const where = {
      isPrivate: false,
      ...(type ? { type: type as never } : {}),
    };
    const items = await this.prisma.group.findMany({
      where,
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { members: { _count: 'desc' } },
      select: GROUP_SELECT,
    });
    const hasMore = items.length > limit;
    return { groups: items.slice(0, limit).map(g => ({ ...g, memberCount: g._count.members, postCount: g._count.posts, _count: undefined })), nextCursor: hasMore ? items[limit - 1].id : null };
  }

  async search(q: string) {
    const items = await this.prisma.group.findMany({
      where: { isPrivate: false, OR: [{ name: { contains: q, mode: 'insensitive' } }, { description: { contains: q, mode: 'insensitive' } }] },
      select: GROUP_SELECT, take: 20,
    });
    return items.map(g => ({ ...g, memberCount: g._count.members, postCount: g._count.posts, _count: undefined }));
  }

  async getOne(id: string, userId?: string) {
    const group = await this.prisma.group.findUnique({
      where: { id },
      select: {
        ...GROUP_SELECT,
        members: { select: { userId: true, role: true, joinedAt: true, user: { select: MEMBER_USER } }, take: 50, orderBy: { joinedAt: 'asc' } },
      },
    });
    if (!group) throw new NotFoundException('Group not found');
    const isMember = userId ? group.members.some(m => m.userId === userId) : false;
    if (group.isPrivate && !isMember) throw new ForbiddenException('This group is private');
    return { ...group, memberCount: group._count.members, postCount: group._count.posts, _count: undefined, isMember };
  }

  async create(userId: string, dto: CreateGroupDto, coverUrl?: string) {
    return this.prisma.$transaction(async (tx) => {
      const group = await tx.group.create({
        data: { ...dto, createdById: userId, coverUrl },
        select: GROUP_SELECT,
      });
      await tx.groupMember.create({ data: { groupId: group.id, userId, role: 'ADMIN' } });
      return { ...group, memberCount: 1, postCount: 0, _count: undefined };
    });
  }

  async join(userId: string, groupId: string) {
    const group = await this.prisma.group.findUnique({ where: { id: groupId } });
    if (!group) throw new NotFoundException('Group not found');
    if (group.isPrivate) throw new ForbiddenException('Cannot join a private group directly');
    const existing = await this.prisma.groupMember.findUnique({ where: { groupId_userId: { groupId, userId } } });
    if (existing) throw new BadRequestException('Already a member');
    return this.prisma.groupMember.create({ data: { groupId, userId, role: 'MEMBER' }, select: { id: true, role: true, joinedAt: true } });
  }

  async leave(userId: string, groupId: string) {
    const member = await this.prisma.groupMember.findUnique({ where: { groupId_userId: { groupId, userId } } });
    if (!member) throw new NotFoundException('Not a member');
    if (member.role === 'ADMIN') {
      const otherAdmin = await this.prisma.groupMember.findFirst({ where: { groupId, role: 'ADMIN', userId: { not: userId } } });
      if (!otherAdmin) throw new BadRequestException('Transfer admin role before leaving');
    }
    await this.prisma.groupMember.delete({ where: { groupId_userId: { groupId, userId } } });
  }

  async myGroups(userId: string) {
    const memberships = await this.prisma.groupMember.findMany({
      where: { userId },
      select: { role: true, group: { select: GROUP_SELECT } },
      orderBy: { joinedAt: 'desc' },
    });
    return memberships.map(m => ({ ...m.group, role: m.role, memberCount: m.group._count.members, postCount: m.group._count.posts, _count: undefined }));
  }

  // Posts
  async getPosts(groupId: string, userId: string | undefined, cursor?: string, limit = 20) {
    const group = await this.prisma.group.findUnique({ where: { id: groupId } });
    if (!group) throw new NotFoundException('Group not found');
    if (group.isPrivate) {
      if (!userId) throw new ForbiddenException('Login required');
      const member = await this.prisma.groupMember.findUnique({ where: { groupId_userId: { groupId, userId } } });
      if (!member) throw new ForbiddenException('Members only');
    }
    const items = await this.prisma.groupPost.findMany({
      where: { groupId },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      select: POST_SELECT,
    });
    const hasMore = items.length > limit;
    return { posts: items.slice(0, limit), nextCursor: hasMore ? items[limit - 1].id : null };
  }

  async createPost(userId: string, groupId: string, dto: CreateGroupPostDto) {
    const member = await this.prisma.groupMember.findUnique({ where: { groupId_userId: { groupId, userId } } });
    if (!member) throw new ForbiddenException('Join the group to post');
    return this.prisma.groupPost.create({ data: { groupId, authorId: userId, content: dto.content }, select: POST_SELECT });
  }

  async deletePost(userId: string, postId: string) {
    const post = await this.prisma.groupPost.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found');
    if (post.authorId !== userId) {
      const member = await this.prisma.groupMember.findUnique({ where: { groupId_userId: { groupId: post.groupId, userId } } });
      if (member?.role !== 'ADMIN') throw new ForbiddenException('Not allowed');
    }
    await this.prisma.groupPost.delete({ where: { id: postId } });
  }
}
