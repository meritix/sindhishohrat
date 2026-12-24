import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePollDto, VoteDto } from './dto/poll.dto';

const AUTHOR_SELECT = { id: true, firstName: true, lastName: true, avatarUrl: true, headline: true };

@Injectable()
export class PollsService {
  constructor(private prisma: PrismaService) {}

  private buildPollResult(poll: any, userId?: string) {
    const totalVotes = poll.votes.length;
    const userVoteOptionIds = userId
      ? poll.votes.filter((v: any) => v.userId === userId).map((v: any) => v.optionId)
      : [];
    const options = poll.options.map((o: any) => {
      const count = poll.votes.filter((v: any) => v.optionId === o.id).length;
      return { id: o.id, text: o.text, order: o.order, voteCount: count, percent: totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0 };
    });
    return {
      id: poll.id, question: poll.question, description: poll.description,
      category: poll.category, isMultiple: poll.isMultiple, endsAt: poll.endsAt,
      isActive: poll.isActive, createdAt: poll.createdAt, author: poll.author,
      options, totalVotes, userVoteOptionIds, hasVoted: userVoteOptionIds.length > 0,
    };
  }

  async list(cursor?: string, category?: string, userId?: string) {
    const take = 20;
    const args: any = {
      where: { isActive: true, ...(category ? { category } : {}) },
      orderBy: { createdAt: 'desc' },
      take: take + 1,
      include: {
        author: { select: AUTHOR_SELECT },
        options: { orderBy: { order: 'asc' } },
        votes: { select: { optionId: true, userId: true } },
      },
    };
    if (cursor) args.cursor = { id: cursor };
    const rows = await this.prisma.poll.findMany(args);
    const hasMore = rows.length > take;
    if (hasMore) rows.pop();
    return {
      polls: rows.map(p => this.buildPollResult(p, userId)),
      nextCursor: hasMore ? rows[rows.length - 1].id : null,
    };
  }

  async getOne(id: string, userId?: string) {
    const poll = await this.prisma.poll.findUnique({
      where: { id },
      include: {
        author: { select: AUTHOR_SELECT },
        options: { orderBy: { order: 'asc' } },
        votes: { select: { optionId: true, userId: true } },
      },
    });
    if (!poll) throw new NotFoundException('Poll not found');
    return this.buildPollResult(poll, userId);
  }

  async create(authorId: string, dto: CreatePollDto) {
    const poll = await this.prisma.poll.create({
      data: {
        question: dto.question,
        description: dto.description,
        category: dto.category ?? 'GENERAL',
        isMultiple: dto.isMultiple ?? false,
        endsAt: dto.endsAt ? new Date(dto.endsAt) : null,
        authorId,
        options: {
          create: dto.options.map((text, i) => ({ text, order: i })),
        },
      },
      include: {
        author: { select: AUTHOR_SELECT },
        options: { orderBy: { order: 'asc' } },
        votes: { select: { optionId: true, userId: true } },
      },
    });
    return this.buildPollResult(poll, authorId);
  }

  async vote(pollId: string, userId: string, dto: VoteDto) {
    const poll = await this.prisma.poll.findUnique({
      where: { id: pollId },
      include: { options: true, votes: { where: { userId } } },
    });
    if (!poll || !poll.isActive) throw new NotFoundException('Poll not found or closed');
    if (poll.endsAt && new Date(poll.endsAt) < new Date()) throw new BadRequestException('Poll has ended');
    if (!poll.isMultiple && dto.optionIds.length > 1) throw new BadRequestException('This poll only allows one choice');

    const validOptionIds = new Set(poll.options.map((o: any) => o.id));
    for (const oid of dto.optionIds) {
      if (!validOptionIds.has(oid)) throw new BadRequestException(`Invalid option: ${oid}`);
    }

    // Remove existing votes then insert new ones atomically
    await this.prisma.$transaction([
      this.prisma.pollVote.deleteMany({ where: { pollId, userId } }),
      ...dto.optionIds.map(optionId =>
        this.prisma.pollVote.create({ data: { pollId, optionId, userId } })
      ),
    ]);

    return this.getOne(pollId, userId);
  }

  async unvote(pollId: string, userId: string) {
    await this.prisma.pollVote.deleteMany({ where: { pollId, userId } });
    return this.getOne(pollId, userId);
  }

  async remove(id: string, userId: string, isAdmin: boolean) {
    const poll = await this.prisma.poll.findUnique({ where: { id } });
    if (!poll) throw new NotFoundException('Poll not found');
    if (!isAdmin && poll.authorId !== userId) throw new ForbiddenException('Not allowed');
    await this.prisma.poll.update({ where: { id }, data: { isActive: false } });
  }
}
