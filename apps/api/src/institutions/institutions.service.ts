import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInstitutionDto } from './dto/institution.dto';

const INST_SELECT = {
  id: true, name: true, type: true, description: true, address: true,
  city: true, state: true, phone: true, email: true, website: true,
  logoUrl: true, foundedYear: true, isVerified: true,
  createdAt: true, updatedAt: true,
  createdBy: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
};

@Injectable()
export class InstitutionsService {
  constructor(private prisma: PrismaService) {}

  async list(type?: string, city?: string, state?: string, cursor?: string, limit = 20) {
    const where = {
      isVerified: true,
      ...(type ? { type: type as never } : {}),
      ...(city ? { city: { contains: city, mode: 'insensitive' as const } } : {}),
      ...(state ? { state: { contains: state, mode: 'insensitive' as const } } : {}),
    };
    const items = await this.prisma.institution.findMany({
      where,
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      select: INST_SELECT,
    });
    const hasMore = items.length > limit;
    return { institutions: items.slice(0, limit), nextCursor: hasMore ? items[limit - 1].id : null };
  }

  async getOne(id: string) {
    const inst = await this.prisma.institution.findUnique({ where: { id }, select: INST_SELECT });
    if (!inst) throw new NotFoundException('Institution not found');
    return inst;
  }

  async search(q: string) {
    return this.prisma.institution.findMany({
      where: {
        isVerified: true,
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { city: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
        ],
      },
      select: INST_SELECT,
      take: 20,
    });
  }

  async create(userId: string, dto: CreateInstitutionDto, logoUrl?: string) {
    return this.prisma.institution.create({
      data: { ...dto, createdById: userId, logoUrl },
      select: INST_SELECT,
    });
  }

  async adminVerify(id: string, isVerified: boolean) {
    const inst = await this.prisma.institution.findUnique({ where: { id } });
    if (!inst) throw new NotFoundException('Institution not found');
    return this.prisma.institution.update({ where: { id }, data: { isVerified }, select: INST_SELECT });
  }

  async adminList() {
    return this.prisma.institution.findMany({
      where: { isVerified: false },
      orderBy: { createdAt: 'asc' },
      select: INST_SELECT,
    });
  }

  async delete(userId: string, id: string, isAdmin: boolean) {
    const inst = await this.prisma.institution.findUnique({ where: { id } });
    if (!inst) throw new NotFoundException('Institution not found');
    if (!isAdmin && inst.createdById !== userId) throw new ForbiddenException('Not yours');
    await this.prisma.institution.delete({ where: { id } });
  }
}
