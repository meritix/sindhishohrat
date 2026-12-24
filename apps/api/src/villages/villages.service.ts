import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVillageDto, LinkVillageDto } from './dto/village.dto';

const VILLAGE_SELECT = {
  id: true, name: true, district: true, state: true,
  panchayatRef: true, population: true, description: true,
  createdAt: true, updatedAt: true,
};

@Injectable()
export class VillagesService {
  constructor(private prisma: PrismaService) {}

  // Leaderboard: villages ranked by number of VERIFIED residents
  async leaderboard(state?: string, limit = 50) {
    const villages = await this.prisma.village.findMany({
      where: state ? { state } : undefined,
      select: {
        ...VILLAGE_SELECT,
        _count: { select: { residents: { where: { verificationStatus: 'VERIFIED' } } } },
      },
      orderBy: { residents: { _count: 'desc' } },
      take: limit,
    });
    return villages.map(v => ({
      ...v,
      residentCount: v._count.residents,
      _count: undefined,
    }));
  }

  async getOne(id: string) {
    const village = await this.prisma.village.findUnique({
      where: { id },
      select: {
        ...VILLAGE_SELECT,
        residents: {
          where: { verificationStatus: 'VERIFIED' },
          select: {
            id: true, firstName: true, lastName: true, avatarUrl: true,
            headline: true, currentCity: true,
            achievements: { where: { status: 'VERIFIED' }, select: { id: true, examType: true, examName: true, rank: true, year: true }, take: 3 },
          },
          take: 50,
        },
        _count: { select: { residents: { where: { verificationStatus: 'VERIFIED' } } } },
      },
    });
    if (!village) throw new NotFoundException('Village not found');
    return { ...village, residentCount: village._count.residents, _count: undefined };
  }

  async search(q: string) {
    return this.prisma.village.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { district: { contains: q, mode: 'insensitive' } },
        ],
      },
      select: { ...VILLAGE_SELECT, _count: { select: { residents: { where: { verificationStatus: 'VERIFIED' } } } } },
      take: 20,
    });
  }

  async create(dto: CreateVillageDto) {
    const existing = await this.prisma.village.findFirst({
      where: { name: { equals: dto.name, mode: 'insensitive' }, district: { equals: dto.district, mode: 'insensitive' }, state: { equals: dto.state, mode: 'insensitive' } },
    });
    if (existing) throw new ConflictException('Village already exists');
    return this.prisma.village.create({ data: dto, select: VILLAGE_SELECT });
  }

  async linkUser(userId: string, dto: LinkVillageDto) {
    const village = await this.prisma.village.findUnique({ where: { id: dto.villageId } });
    if (!village) throw new NotFoundException('Village not found');
    return this.prisma.user.update({
      where: { id: userId },
      data: { villageId: dto.villageId },
      select: { id: true, villageId: true },
    });
  }

  async states() {
    const rows = await this.prisma.village.findMany({ select: { state: true }, distinct: ['state'], orderBy: { state: 'asc' } });
    return rows.map(r => r.state);
  }
}
