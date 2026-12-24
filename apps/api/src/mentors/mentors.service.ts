import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertMentorProfileDto, SendMentorRequestDto } from './dto/mentor.dto';

const USER_SELECT = {
  id: true, firstName: true, lastName: true, avatarUrl: true, headline: true,
  currentCity: true, villageOrigin: true, districtOrigin: true,
  verificationStatus: true,
  achievements: { where: { status: 'VERIFIED' as const }, select: { id: true, examType: true, examName: true, rank: true, year: true }, take: 3 },
};

const PROFILE_SELECT = {
  id: true, subjects: true, bio: true, availability: true, maxMentees: true, isActive: true, createdAt: true,
  user: { select: USER_SELECT },
};

const REQUEST_SELECT = {
  id: true, message: true, status: true, createdAt: true, updatedAt: true,
  mentor: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, headline: true } },
  mentee: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, headline: true } },
};

@Injectable()
export class MentorsService {
  constructor(private prisma: PrismaService) {}

  async listMentors(subject?: string, cursor?: string, limit = 20) {
    const where = {
      isActive: true,
      ...(subject ? { subjects: { has: subject } } : {}),
    };
    const items = await this.prisma.mentorProfile.findMany({
      where,
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      select: PROFILE_SELECT,
    });
    const hasMore = items.length > limit;
    return { mentors: items.slice(0, limit), nextCursor: hasMore ? items[limit - 1].id : null };
  }

  async getProfile(userId: string) {
    const profile = await this.prisma.mentorProfile.findUnique({ where: { userId }, select: PROFILE_SELECT });
    if (!profile) throw new NotFoundException('Mentor profile not found');
    return profile;
  }

  async upsertProfile(userId: string, dto: UpsertMentorProfileDto) {
    return this.prisma.mentorProfile.upsert({
      where: { userId },
      create: { userId, ...dto },
      update: dto,
      select: PROFILE_SELECT,
    });
  }

  async deleteProfile(userId: string) {
    await this.prisma.mentorProfile.delete({ where: { userId } }).catch(() => null);
  }

  async sendRequest(menteeId: string, dto: SendMentorRequestDto) {
    if (dto.mentorId === menteeId) throw new BadRequestException('Cannot request yourself');
    const mentorProfile = await this.prisma.mentorProfile.findUnique({ where: { userId: dto.mentorId } });
    if (!mentorProfile || !mentorProfile.isActive) throw new NotFoundException('Mentor not available');

    const existing = await this.prisma.mentorRequest.findUnique({
      where: { mentorId_menteeId: { mentorId: dto.mentorId, menteeId } },
    });
    if (existing) throw new BadRequestException('Request already sent');

    // Check mentor capacity
    const activeCount = await this.prisma.mentorRequest.count({ where: { mentorId: dto.mentorId, status: 'ACCEPTED' } });
    if (activeCount >= mentorProfile.maxMentees) throw new BadRequestException('Mentor has reached capacity');

    return this.prisma.mentorRequest.create({
      data: { mentorId: dto.mentorId, menteeId, message: dto.message },
      select: REQUEST_SELECT,
    });
  }

  async updateRequest(userId: string, requestId: string, status: 'ACCEPTED' | 'REJECTED' | 'ENDED') {
    const req = await this.prisma.mentorRequest.findUnique({ where: { id: requestId } });
    if (!req) throw new NotFoundException('Request not found');

    // Mentor can accept/reject; either party can end
    if (status === 'ACCEPTED' || status === 'REJECTED') {
      if (req.mentorId !== userId) throw new ForbiddenException('Only the mentor can accept or reject');
    } else if (status === 'ENDED') {
      if (req.mentorId !== userId && req.menteeId !== userId) throw new ForbiddenException('Not your request');
    }

    return this.prisma.mentorRequest.update({
      where: { id: requestId },
      data: { status },
      select: REQUEST_SELECT,
    });
  }

  // My incoming requests (as mentor)
  async myIncomingRequests(userId: string) {
    return this.prisma.mentorRequest.findMany({
      where: { mentorId: userId },
      orderBy: { createdAt: 'desc' },
      select: REQUEST_SELECT,
    });
  }

  // My outgoing requests (as mentee)
  async myOutgoingRequests(userId: string) {
    return this.prisma.mentorRequest.findMany({
      where: { menteeId: userId },
      orderBy: { createdAt: 'desc' },
      select: REQUEST_SELECT,
    });
  }

  async requestStatus(menteeId: string, mentorId: string) {
    const req = await this.prisma.mentorRequest.findUnique({
      where: { mentorId_menteeId: { mentorId, menteeId } },
      select: REQUEST_SELECT,
    });
    return req ?? null;
  }
}
