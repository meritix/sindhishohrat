import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCampaignDto, CreateDonationDto } from './dto/donation.dto';

const CREATOR_SELECT = { id: true, firstName: true, lastName: true, avatarUrl: true, headline: true };

const CAMPAIGN_SELECT = {
  id: true, title: true, description: true, goalAmount: true, imageUrl: true,
  status: true, endDate: true, createdAt: true, updatedAt: true,
  createdBy: { select: CREATOR_SELECT },
  _count: { select: { donations: true } },
  donations: {
    select: { amount: true },
  },
};

const DONATION_SELECT = {
  id: true, amount: true, message: true, isAnonymous: true, createdAt: true,
  donor: { select: CREATOR_SELECT },
};

function mapCampaign(c: { donations: { amount: number }[]; _count: { donations: number }; [k: string]: unknown }) {
  const raisedAmount = c.donations.reduce((s: number, d: { amount: number }) => s + d.amount, 0);
  const { donations: _, _count, ...rest } = c;
  return { ...rest, raisedAmount, donorCount: _count.donations };
}

@Injectable()
export class DonationsService {
  constructor(private prisma: PrismaService) {}

  async list(cursor?: string, limit = 20) {
    const items = await this.prisma.campaign.findMany({
      where: { status: { not: 'CANCELLED' } },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      select: CAMPAIGN_SELECT,
    });
    const hasMore = items.length > limit;
    return { campaigns: items.slice(0, limit).map(mapCampaign), nextCursor: hasMore ? items[limit - 1].id : null };
  }

  async getOne(id: string) {
    const c = await this.prisma.campaign.findUnique({
      where: { id },
      select: {
        ...CAMPAIGN_SELECT,
        donations: {
          select: DONATION_SELECT,
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
      },
    });
    if (!c) throw new NotFoundException('Campaign not found');
    const raisedAmount = c.donations.reduce((s, d) => s + d.amount, 0);
    const { _count, ...rest } = c;
    return {
      ...rest,
      raisedAmount,
      donorCount: _count.donations,
      donations: c.donations.map(d => ({
        ...d,
        donor: d.isAnonymous ? null : d.donor,
      })),
    };
  }

  async mine(userId: string) {
    const items = await this.prisma.campaign.findMany({
      where: { createdById: userId },
      orderBy: { createdAt: 'desc' },
      select: CAMPAIGN_SELECT,
    });
    return items.map(mapCampaign);
  }

  async create(userId: string, dto: CreateCampaignDto, imageUrl?: string) {
    const c = await this.prisma.campaign.create({
      data: {
        title: dto.title,
        description: dto.description,
        goalAmount: dto.goalAmount ?? 0,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        imageUrl,
        createdById: userId,
      },
      select: CAMPAIGN_SELECT,
    });
    return mapCampaign(c);
  }

  async donate(userId: string, campaignId: string, dto: CreateDonationDto) {
    const campaign = await this.prisma.campaign.findUnique({ where: { id: campaignId } });
    if (!campaign) throw new NotFoundException('Campaign not found');
    if (campaign.status !== 'ACTIVE') throw new ForbiddenException('Campaign is no longer active');
    return this.prisma.donation.create({
      data: { campaignId, donorId: userId, amount: dto.amount, message: dto.message, isAnonymous: dto.isAnonymous ?? false },
      select: DONATION_SELECT,
    });
  }

  async updateStatus(userId: string, id: string, status: 'COMPLETED' | 'CANCELLED') {
    const c = await this.prisma.campaign.findUnique({ where: { id } });
    if (!c) throw new NotFoundException('Campaign not found');
    if (c.createdById !== userId) throw new ForbiddenException('Not your campaign');
    const updated = await this.prisma.campaign.update({ where: { id }, data: { status }, select: CAMPAIGN_SELECT });
    return mapCampaign(updated);
  }
}
