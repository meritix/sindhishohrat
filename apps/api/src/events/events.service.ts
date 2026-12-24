import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/event.dto';

const ORGANIZER_SELECT = { id: true, firstName: true, lastName: true, avatarUrl: true, headline: true };

const EVENT_SELECT = {
  id: true, title: true, description: true, date: true, endDate: true,
  location: true, isOnline: true, eventUrl: true, coverImageUrl: true,
  category: true, maxAttendees: true, isActive: true, createdAt: true,
  organizer: { select: ORGANIZER_SELECT },
  _count: { select: { attendees: true } },
};

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async list(opts?: { upcoming?: boolean; category?: string; cursor?: string; userId?: string }) {
    const now = new Date();
    const where: Record<string, unknown> = { isActive: true };
    if (opts?.upcoming !== false) where.date = { gte: now };
    if (opts?.category) where.category = { contains: opts.category, mode: 'insensitive' };
    if (opts?.cursor) where.id = { lt: opts.cursor };

    const events = await this.prisma.event.findMany({
      where,
      orderBy: { date: 'asc' },
      take: 20,
      select: EVENT_SELECT,
    });

    let registeredIds: Set<string> = new Set();
    if (opts?.userId) {
      const attendances = await this.prisma.eventAttendee.findMany({
        where: { userId: opts.userId, eventId: { in: events.map(e => e.id) } },
        select: { eventId: true },
      });
      registeredIds = new Set(attendances.map(a => a.eventId));
    }

    return {
      events: events.map(e => ({ ...e, attendeeCount: e._count.attendees, isRegistered: registeredIds.has(e.id) })),
      nextCursor: events.length === 20 ? events[events.length - 1].id : null,
    };
  }

  async search(q: string) {
    return this.prisma.event.findMany({
      where: {
        isActive: true,
        date: { gte: new Date() },
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { location: { contains: q, mode: 'insensitive' } },
          { category: { contains: q, mode: 'insensitive' } },
        ],
      },
      orderBy: { date: 'asc' },
      take: 20,
      select: EVENT_SELECT,
    });
  }

  async getOne(id: string, userId?: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      select: {
        ...EVENT_SELECT,
        attendees: {
          take: 20,
          orderBy: { createdAt: 'asc' },
          select: { user: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, headline: true } } },
        },
      },
    });
    if (!event || !event.isActive) throw new NotFoundException('Event not found');
    const isRegistered = userId ? !!(await this.prisma.eventAttendee.findUnique({ where: { eventId_userId: { eventId: id, userId } } })) : false;
    return { ...event, attendeeCount: event._count.attendees, isRegistered };
  }

  async mine(userId: string) {
    const events = await this.prisma.event.findMany({
      where: { organizerId: userId },
      orderBy: { date: 'desc' },
      select: { ...EVENT_SELECT },
    });
    return events.map(e => ({ ...e, attendeeCount: e._count.attendees }));
  }

  async create(userId: string, dto: CreateEventDto) {
    const event = await this.prisma.event.create({
      data: {
        title: dto.title, description: dto.description,
        date: new Date(dto.date),
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        location: dto.location, isOnline: dto.isOnline ?? false,
        eventUrl: dto.eventUrl, category: dto.category,
        maxAttendees: dto.maxAttendees,
        organizerId: userId,
      },
      select: EVENT_SELECT,
    });
    return { ...event, attendeeCount: 0, isRegistered: false };
  }

  async register(userId: string, eventId: string) {
    const event = await this.prisma.event.findUnique({ where: { id: eventId }, select: { maxAttendees: true, _count: { select: { attendees: true } } } });
    if (!event) throw new NotFoundException('Event not found');
    if (event.maxAttendees && event._count.attendees >= event.maxAttendees) throw new ConflictException('Event is full');
    try {
      await this.prisma.eventAttendee.create({ data: { eventId, userId } });
    } catch {
      throw new ConflictException('Already registered');
    }
    return { registered: true };
  }

  async unregister(userId: string, eventId: string) {
    await this.prisma.eventAttendee.deleteMany({ where: { eventId, userId } });
    return { registered: false };
  }

  async cancel(userId: string, eventId: string, isAdmin = false) {
    const event = await this.prisma.event.findUnique({ where: { id: eventId } });
    if (!event) throw new NotFoundException('Event not found');
    if (!isAdmin && event.organizerId !== userId) throw new ForbiddenException();
    return this.prisma.event.update({ where: { id: eventId }, data: { isActive: false }, select: EVENT_SELECT });
  }
}
