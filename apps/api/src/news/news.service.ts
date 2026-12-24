import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNewsDto } from './dto/news.dto';

const AUTHOR_SELECT = { id: true, firstName: true, lastName: true, avatarUrl: true, headline: true };

const NEWS_SELECT = {
  id: true,
  title: true,
  excerpt: true,
  category: true,
  coverImageUrl: true,
  isPinned: true,
  createdAt: true,
  author: { select: AUTHOR_SELECT },
};

const NEWS_BODY_SELECT = { ...NEWS_SELECT, body: true };

@Injectable()
export class NewsService {
  constructor(private prisma: PrismaService) {}

  async list(cursor?: string) {
    const take = 20;
    const args: Parameters<typeof this.prisma.news.findMany>[0] = {
      where: { isPublished: true },
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
      take: take + 1,
      select: NEWS_SELECT,
    };
    if (cursor) args.cursor = { id: cursor };
    const rows = await this.prisma.news.findMany(args);
    const hasMore = rows.length > take;
    if (hasMore) rows.pop();
    return { articles: rows, nextCursor: hasMore ? rows[rows.length - 1].id : null };
  }

  async getOne(id: string) {
    const article = await this.prisma.news.findUnique({
      where: { id, isPublished: true },
      select: NEWS_BODY_SELECT,
    });
    if (!article) throw new NotFoundException('Article not found');
    return article;
  }

  async search(q: string) {
    const rows = await this.prisma.news.findMany({
      where: {
        isPublished: true,
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { body: { contains: q, mode: 'insensitive' } },
        ],
      },
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
      take: 20,
      select: NEWS_SELECT,
    });
    return { articles: rows };
  }

  async create(authorId: string, dto: CreateNewsDto) {
    const excerpt = dto.excerpt ?? dto.body.slice(0, 200).replace(/\n/g, ' ') + (dto.body.length > 200 ? '…' : '');
    return this.prisma.news.create({
      data: {
        title: dto.title,
        body: dto.body,
        excerpt,
        category: dto.category ?? 'ANNOUNCEMENT',
        coverImageUrl: dto.coverImageUrl,
        isPinned: dto.isPinned ?? false,
        authorId,
      },
      select: NEWS_BODY_SELECT,
    });
  }

  async pin(id: string, userId: string, isAdmin: boolean, pin: boolean) {
    if (!isAdmin) throw new ForbiddenException('Admins only');
    const article = await this.prisma.news.findUnique({ where: { id } });
    if (!article) throw new NotFoundException('Article not found');
    return this.prisma.news.update({ where: { id }, data: { isPinned: pin }, select: NEWS_SELECT });
  }

  async remove(id: string, userId: string, isAdmin: boolean) {
    const article = await this.prisma.news.findUnique({ where: { id } });
    if (!article) throw new NotFoundException('Article not found');
    if (!isAdmin && article.authorId !== userId) throw new ForbiddenException('Not allowed');
    await this.prisma.news.update({ where: { id }, data: { isPublished: false } });
  }
}
