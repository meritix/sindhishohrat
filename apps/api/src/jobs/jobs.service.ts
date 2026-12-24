import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJobDto } from './dto/job.dto';
import { JobType } from '@prisma/client';

const JOB_SELECT = {
  id: true, title: true, company: true, description: true,
  location: true, type: true, category: true, salary: true,
  applyUrl: true, isRemote: true, isActive: true, createdAt: true,
  postedBy: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, headline: true } },
};

@Injectable()
export class JobsService {
  constructor(private prisma: PrismaService) {}

  async list(opts?: { type?: string; category?: string; remote?: boolean; cursor?: string }) {
    const where: Record<string, unknown> = { isActive: true };
    if (opts?.type) where.type = opts.type as JobType;
    if (opts?.category) where.category = { contains: opts.category, mode: 'insensitive' };
    if (opts?.remote === true) where.isRemote = true;
    if (opts?.cursor) where.id = { lt: opts.cursor };

    const jobs = await this.prisma.job.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: JOB_SELECT,
    });
    return { jobs, nextCursor: jobs.length === 20 ? jobs[jobs.length - 1].id : null };
  }

  async search(q: string) {
    return this.prisma.job.findMany({
      where: {
        isActive: true,
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { company: { contains: q, mode: 'insensitive' } },
          { category: { contains: q, mode: 'insensitive' } },
          { location: { contains: q, mode: 'insensitive' } },
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: JOB_SELECT,
    });
  }

  async getOne(id: string) {
    const job = await this.prisma.job.findUnique({ where: { id }, select: JOB_SELECT });
    if (!job || !job.isActive) throw new NotFoundException('Job not found');
    return job;
  }

  async mine(userId: string) {
    return this.prisma.job.findMany({
      where: { postedById: userId },
      orderBy: { createdAt: 'desc' },
      select: JOB_SELECT,
    });
  }

  async create(userId: string, dto: CreateJobDto) {
    return this.prisma.job.create({
      data: {
        title: dto.title,
        company: dto.company,
        description: dto.description,
        location: dto.location,
        type: dto.type ?? 'FULL_TIME',
        category: dto.category,
        salary: dto.salary,
        applyUrl: dto.applyUrl,
        isRemote: dto.isRemote ?? false,
        postedById: userId,
      },
      select: JOB_SELECT,
    });
  }

  async deactivate(userId: string, jobId: string, isAdmin = false) {
    const job = await this.prisma.job.findUnique({ where: { id: jobId } });
    if (!job) throw new NotFoundException('Job not found');
    if (!isAdmin && job.postedById !== userId) throw new ForbiddenException();
    return this.prisma.job.update({ where: { id: jobId }, data: { isActive: false }, select: JOB_SELECT });
  }
}
