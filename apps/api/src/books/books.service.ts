import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/book.dto';

const SELLER_SELECT = { id: true, firstName: true, lastName: true, avatarUrl: true, headline: true, currentCity: true };

const BOOK_SELECT = {
  id: true, title: true, author: true, subject: true, condition: true,
  price: true, sellerNote: true, imageUrl: true, status: true,
  createdAt: true, updatedAt: true,
  seller: { select: SELLER_SELECT },
};

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  async list(opts: { subject?: string; condition?: string; cursor?: string; limit?: number; freeOnly?: boolean }) {
    const limit = opts.limit ?? 20;
    const where = {
      status: 'AVAILABLE' as const,
      ...(opts.subject ? { subject: { contains: opts.subject, mode: 'insensitive' as const } } : {}),
      ...(opts.condition ? { condition: opts.condition as never } : {}),
      ...(opts.freeOnly ? { price: 0 } : {}),
    };
    const items = await this.prisma.book.findMany({
      where,
      take: limit + 1,
      ...(opts.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      select: BOOK_SELECT,
    });
    const hasMore = items.length > limit;
    return { books: items.slice(0, limit), nextCursor: hasMore ? items[limit - 1].id : null };
  }

  async search(q: string) {
    return this.prisma.book.findMany({
      where: {
        status: 'AVAILABLE',
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { author: { contains: q, mode: 'insensitive' } },
          { subject: { contains: q, mode: 'insensitive' } },
        ],
      },
      select: BOOK_SELECT,
      take: 20,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOne(id: string) {
    const book = await this.prisma.book.findUnique({ where: { id }, select: BOOK_SELECT });
    if (!book) throw new NotFoundException('Book not found');
    return book;
  }

  async mine(userId: string) {
    return this.prisma.book.findMany({
      where: { sellerId: userId },
      select: BOOK_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: string, dto: CreateBookDto, imageUrl?: string) {
    return this.prisma.book.create({
      data: {
        ...dto,
        price: dto.price ?? 0,
        condition: dto.condition ?? 'GOOD',
        sellerId: userId,
        imageUrl,
      },
      select: BOOK_SELECT,
    });
  }

  async markSold(userId: string, id: string) {
    const book = await this.prisma.book.findUnique({ where: { id } });
    if (!book) throw new NotFoundException('Book not found');
    if (book.sellerId !== userId) throw new ForbiddenException('Not your listing');
    return this.prisma.book.update({ where: { id }, data: { status: 'SOLD' }, select: BOOK_SELECT });
  }

  async delete(userId: string, id: string) {
    const book = await this.prisma.book.findUnique({ where: { id } });
    if (!book) throw new NotFoundException('Book not found');
    if (book.sellerId !== userId) throw new ForbiddenException('Not your listing');
    await this.prisma.book.delete({ where: { id } });
  }
}
