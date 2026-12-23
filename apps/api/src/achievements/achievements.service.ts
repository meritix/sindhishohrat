import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAchievementDto } from './dto/create-achievement.dto';

const USER_SELECT = {
  id: true, firstName: true, lastName: true, avatarUrl: true,
  headline: true, villageOrigin: true, districtOrigin: true, stateOrigin: true, currentCity: true,
};

const ACH_SELECT = {
  id: true, examType: true, examName: true, rank: true, year: true,
  description: true, proofUrl: true, status: true, verificationNote: true,
  verifiedAt: true, createdAt: true, updatedAt: true,
  user: { select: USER_SELECT },
};

@Injectable()
export class AchievementsService {
  constructor(private prisma: PrismaService) {}

  async submit(userId: string, dto: CreateAchievementDto, proofUrl?: string) {
    return this.prisma.achievement.create({
      data: { userId, ...dto, proofUrl },
      select: ACH_SELECT,
    });
  }

  async listVerified(examType?: string, year?: number, cursor?: string, limit = 20) {
    const where = {
      status: 'VERIFIED' as const,
      ...(examType ? { examType: examType as never } : {}),
      ...(year ? { year } : {}),
    };
    const items = await this.prisma.achievement.findMany({
      where,
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: [{ year: 'desc' }, { rank: 'asc' }],
      select: ACH_SELECT,
    });
    const hasMore = items.length > limit;
    return { achievements: items.slice(0, limit), nextCursor: hasMore ? items[limit - 1].id : null };
  }

  async listMine(userId: string) {
    return this.prisma.achievement.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: ACH_SELECT,
    });
  }

  async delete(userId: string, id: string) {
    const a = await this.prisma.achievement.findUnique({ where: { id } });
    if (!a) throw new NotFoundException('Achievement not found');
    if (a.userId !== userId) throw new ForbiddenException('Not yours');
    await this.prisma.achievement.delete({ where: { id } });
  }

  // admin
  async adminQueue() {
    return this.prisma.achievement.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'asc' },
      select: ACH_SELECT,
    });
  }

  async adminApprove(id: string) {
    return this.prisma.achievement.update({
      where: { id },
      data: { status: 'VERIFIED', verifiedAt: new Date(), verificationNote: null },
      select: ACH_SELECT,
    });
  }

  async adminReject(id: string, note: string) {
    return this.prisma.achievement.update({
      where: { id },
      data: { status: 'REJECTED', verificationNote: note },
      select: ACH_SELECT,
    });
  }
}
