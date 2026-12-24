import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateListingDto, UpdateListingDto } from './dto/directory.dto';

const OWNER_SELECT = { id: true, firstName: true, lastName: true, avatarUrl: true, headline: true };

const LISTING_SELECT = {
  id: true, name: true, description: true, category: true,
  phone: true, email: true, website: true,
  address: true, city: true, state: true, country: true,
  logoUrl: true, coverUrl: true, tags: true,
  isVerified: true, createdAt: true,
  owner: { select: OWNER_SELECT },
};

@Injectable()
export class DirectoryService {
  constructor(private prisma: PrismaService) {}

  async list(opts: { cursor?: string; category?: string; city?: string; q?: string }) {
    const take = 24;
    const where: any = { isActive: true };
    if (opts.category) where.category = opts.category;
    if (opts.city) where.city = { contains: opts.city, mode: 'insensitive' };
    if (opts.q) {
      where.OR = [
        { name: { contains: opts.q, mode: 'insensitive' } },
        { description: { contains: opts.q, mode: 'insensitive' } },
        { tags: { contains: opts.q, mode: 'insensitive' } },
        { city: { contains: opts.q, mode: 'insensitive' } },
      ];
    }
    const args: any = {
      where,
      orderBy: [{ isVerified: 'desc' }, { createdAt: 'desc' }],
      take: take + 1,
      select: LISTING_SELECT,
    };
    if (opts.cursor) args.cursor = { id: opts.cursor };
    const rows = await this.prisma.directoryListing.findMany(args);
    const hasMore = rows.length > take;
    if (hasMore) rows.pop();
    return { listings: rows, nextCursor: hasMore ? rows[rows.length - 1].id : null };
  }

  async cities() {
    const rows = await this.prisma.directoryListing.findMany({
      where: { isActive: true },
      select: { city: true },
      distinct: ['city'],
      orderBy: { city: 'asc' },
    });
    return rows.map(r => r.city);
  }

  async getOne(id: string) {
    const listing = await this.prisma.directoryListing.findUnique({
      where: { id, isActive: true },
      select: LISTING_SELECT,
    });
    if (!listing) throw new NotFoundException('Listing not found');
    return listing;
  }

  async mine(ownerId: string) {
    return this.prisma.directoryListing.findMany({
      where: { ownerId, isActive: true },
      orderBy: { createdAt: 'desc' },
      select: LISTING_SELECT,
    });
  }

  async create(ownerId: string, dto: CreateListingDto) {
    return this.prisma.directoryListing.create({
      data: { ...dto, ownerId, country: dto.country ?? 'India' },
      select: LISTING_SELECT,
    });
  }

  async update(id: string, userId: string, isAdmin: boolean, dto: UpdateListingDto) {
    const listing = await this.prisma.directoryListing.findUnique({ where: { id } });
    if (!listing) throw new NotFoundException('Listing not found');
    if (!isAdmin && listing.ownerId !== userId) throw new ForbiddenException('Not allowed');
    return this.prisma.directoryListing.update({ where: { id }, data: dto, select: LISTING_SELECT });
  }

  async verify(id: string, isAdmin: boolean) {
    if (!isAdmin) throw new ForbiddenException('Admins only');
    const listing = await this.prisma.directoryListing.findUnique({ where: { id } });
    if (!listing) throw new NotFoundException('Listing not found');
    return this.prisma.directoryListing.update({
      where: { id },
      data: { isVerified: !listing.isVerified },
      select: LISTING_SELECT,
    });
  }

  async remove(id: string, userId: string, isAdmin: boolean) {
    const listing = await this.prisma.directoryListing.findUnique({ where: { id } });
    if (!listing) throw new NotFoundException('Listing not found');
    if (!isAdmin && listing.ownerId !== userId) throw new ForbiddenException('Not allowed');
    await this.prisma.directoryListing.update({ where: { id }, data: { isActive: false } });
  }
}
