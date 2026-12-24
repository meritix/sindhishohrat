import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateListingDto, UpdateListingDto } from './dto/marketplace.dto';

const SELLER_SELECT = { id: true, firstName: true, lastName: true, avatarUrl: true, headline: true };

const LISTING_SELECT = {
  id: true, title: true, description: true, type: true, category: true,
  condition: true, price: true, currency: true, images: true,
  city: true, state: true, phone: true, status: true, createdAt: true,
  seller: { select: SELLER_SELECT },
};

@Injectable()
export class MarketplaceService {
  constructor(private prisma: PrismaService) {}

  async list(opts: { cursor?: string; category?: string; type?: string; city?: string; q?: string; status?: string }) {
    const take = 24;
    const where: any = {};
    if (opts.category) where.category = opts.category;
    if (opts.type) where.type = opts.type;
    if (opts.city) where.city = { contains: opts.city, mode: 'insensitive' };
    if (opts.status) where.status = opts.status;
    else where.status = 'AVAILABLE';
    if (opts.q) {
      where.OR = [
        { title: { contains: opts.q, mode: 'insensitive' } },
        { description: { contains: opts.q, mode: 'insensitive' } },
        { city: { contains: opts.q, mode: 'insensitive' } },
      ];
      delete where.status;
    }
    const args: any = {
      where,
      orderBy: { createdAt: 'desc' },
      take: take + 1,
      select: LISTING_SELECT,
    };
    if (opts.cursor) args.cursor = { id: opts.cursor };
    const rows = await this.prisma.marketListing.findMany(args);
    const hasMore = rows.length > take;
    if (hasMore) rows.pop();
    return { listings: rows, nextCursor: hasMore ? rows[rows.length - 1].id : null };
  }

  async getOne(id: string) {
    const listing = await this.prisma.marketListing.findUnique({ where: { id }, select: LISTING_SELECT });
    if (!listing) throw new NotFoundException('Listing not found');
    return listing;
  }

  async mine(sellerId: string) {
    return this.prisma.marketListing.findMany({
      where: { sellerId },
      orderBy: { createdAt: 'desc' },
      select: LISTING_SELECT,
    });
  }

  async create(sellerId: string, dto: CreateListingDto) {
    return this.prisma.marketListing.create({
      data: {
        title: dto.title,
        description: dto.description,
        type: dto.type ?? 'SELL',
        category: dto.category ?? 'OTHER',
        condition: dto.condition,
        price: dto.price,
        currency: dto.currency ?? 'INR',
        images: dto.images,
        city: dto.city,
        state: dto.state,
        phone: dto.phone,
        sellerId,
      },
      select: LISTING_SELECT,
    });
  }

  async update(id: string, userId: string, isAdmin: boolean, dto: UpdateListingDto) {
    const listing = await this.prisma.marketListing.findUnique({ where: { id } });
    if (!listing) throw new NotFoundException('Listing not found');
    if (!isAdmin && listing.sellerId !== userId) throw new ForbiddenException('Not allowed');
    return this.prisma.marketListing.update({ where: { id }, data: dto, select: LISTING_SELECT });
  }

  async remove(id: string, userId: string, isAdmin: boolean) {
    const listing = await this.prisma.marketListing.findUnique({ where: { id } });
    if (!listing) throw new NotFoundException('Listing not found');
    if (!isAdmin && listing.sellerId !== userId) throw new ForbiddenException('Not allowed');
    await this.prisma.marketListing.delete({ where: { id } });
  }
}
