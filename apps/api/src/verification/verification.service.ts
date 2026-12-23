import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitVerificationDto } from './dto/submit-verification.dto';

@Injectable()
export class VerificationService {
  constructor(private prisma: PrismaService) {}

  async submit(userId: string, dto: SubmitVerificationDto, docUrl?: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (user.verificationStatus === 'VERIFIED') {
      throw new BadRequestException('Already verified');
    }
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        villageOrigin: dto.villageOrigin,
        districtOrigin: dto.districtOrigin,
        stateOrigin: dto.stateOrigin,
        currentCity: dto.currentCity,
        panchayatName: dto.panchayatName,
        verificationDocUrl: docUrl ?? undefined,
        verificationStatus: 'PENDING',
        verificationNote: null,
      },
      select: {
        id: true,
        verificationStatus: true,
        villageOrigin: true,
        districtOrigin: true,
        stateOrigin: true,
        currentCity: true,
        panchayatName: true,
        verificationDocUrl: true,
        verifiedAt: true,
        verificationNote: true,
      },
    });
  }

  async getStatus(userId: string) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        verificationStatus: true,
        villageOrigin: true,
        districtOrigin: true,
        stateOrigin: true,
        currentCity: true,
        panchayatName: true,
        verificationDocUrl: true,
        verifiedAt: true,
        verificationNote: true,
      },
    });
  }
}
