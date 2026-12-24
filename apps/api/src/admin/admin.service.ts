import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const ADMIN_SELECT = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  avatarUrl: true,
  verificationStatus: true,
  villageOrigin: true,
  districtOrigin: true,
  stateOrigin: true,
  currentCity: true,
  panchayatName: true,
  verificationDocUrl: true,
  verificationNote: true,
  createdAt: true,
  updatedAt: true,
  isAdmin: true,
};

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const [totalUsers, pendingVerification, verifiedUsers] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { verificationStatus: 'PENDING' } }),
      this.prisma.user.count({ where: { verificationStatus: 'VERIFIED' } }),
    ]);
    return { totalUsers, pendingVerification, verifiedUsers };
  }

  async listVerificationQueue(status: 'PENDING' | 'ALL' = 'PENDING') {
    return this.prisma.user.findMany({
      where: status === 'ALL' ? {} : { verificationStatus: status },
      select: ADMIN_SELECT,
      orderBy: { updatedAt: 'asc' },
    });
  }

  async approveVerification(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // Auto-link user to their village, creating it if needed
    let villageId: string | undefined;
    if (user.villageOrigin && user.districtOrigin && user.stateOrigin) {
      const village = await this.prisma.village.upsert({
        where: { name_district_state: { name: user.villageOrigin, district: user.districtOrigin, state: user.stateOrigin } },
        create: { name: user.villageOrigin, district: user.districtOrigin, state: user.stateOrigin, panchayatRef: user.panchayatName },
        update: {},
        select: { id: true },
      });
      villageId = village.id;
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { verificationStatus: 'VERIFIED', verifiedAt: new Date(), verificationNote: null, ...(villageId ? { villageId } : {}) },
      select: ADMIN_SELECT,
    });
  }

  async rejectVerification(userId: string, note: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return this.prisma.user.update({
      where: { id: userId },
      data: { verificationStatus: 'REJECTED', verificationNote: note },
      select: ADMIN_SELECT,
    });
  }

  async listAllUsers(page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({ skip, take: limit, select: ADMIN_SELECT, orderBy: { createdAt: 'desc' } }),
      this.prisma.user.count(),
    ]);
    return { users, total, page, limit };
  }

  async setAdmin(userId: string, isAdmin: boolean) {
    return this.prisma.user.update({ where: { id: userId }, data: { isAdmin }, select: { id: true, email: true, isAdmin: true } });
  }
}
