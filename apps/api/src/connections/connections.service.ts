import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { ConnectionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import type { ConnectionItem, ConnectionStatusResult, UserProfile } from '@ss/shared';

@Injectable()
export class ConnectionsService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  async send(senderId: string, receiverId: string): Promise<ConnectionItem> {
    if (senderId === receiverId)
      throw new BadRequestException({ code: 'SELF_CONNECT', message: 'Cannot connect to yourself' });

    const existing = await this.prisma.connection.findFirst({
      where: {
        OR: [
          { senderId, receiverId },
          { senderId: receiverId, receiverId: senderId },
        ],
      },
    });
    if (existing)
      throw new BadRequestException({ code: 'ALREADY_EXISTS', message: 'Connection already exists' });

    const receiver = await this.prisma.user.findUnique({ where: { id: receiverId } });
    if (!receiver) throw new NotFoundException({ code: 'USER_NOT_FOUND', message: 'User not found' });

    const conn = await this.prisma.connection.create({
      data: { senderId, receiverId },
      include: { receiver: true, sender: true },
    });
    const senderName = `${conn.sender.firstName} ${conn.sender.lastName}`;
    void this.notifications.create({
      userId: receiverId,
      actorId: senderId,
      type: 'CONNECTION_REQUEST',
      entityId: conn.id,
      body: `${senderName} sent you a connection request`,
    });
    return { id: conn.id, status: 'PENDING', createdAt: conn.createdAt.toISOString(), user: this.toProfile(conn.receiver) };
  }

  async accept(userId: string, connectionId: string): Promise<ConnectionItem> {
    const conn = await this.prisma.connection.findUnique({
      where: { id: connectionId },
      include: { sender: true },
    });
    if (!conn || conn.receiverId !== userId)
      throw new NotFoundException({ code: 'NOT_FOUND', message: 'Connection request not found' });
    if (conn.status !== ConnectionStatus.PENDING)
      throw new BadRequestException({ code: 'NOT_PENDING', message: 'Connection is not pending' });

    const updated = await this.prisma.connection.update({
      where: { id: connectionId },
      data: { status: ConnectionStatus.ACCEPTED },
      include: { sender: true, receiver: true },
    });
    const receiverName = `${updated.receiver.firstName} ${updated.receiver.lastName}`;
    void this.notifications.create({
      userId: updated.senderId,
      actorId: userId,
      type: 'CONNECTION_ACCEPTED',
      entityId: connectionId,
      body: `${receiverName} accepted your connection request`,
    });
    return { id: updated.id, status: 'ACCEPTED', createdAt: updated.createdAt.toISOString(), user: this.toProfile(updated.sender) };
  }

  async reject(userId: string, connectionId: string): Promise<void> {
    const conn = await this.prisma.connection.findUnique({ where: { id: connectionId } });
    if (!conn || conn.receiverId !== userId)
      throw new NotFoundException({ code: 'NOT_FOUND', message: 'Connection request not found' });
    if (conn.status !== ConnectionStatus.PENDING)
      throw new BadRequestException({ code: 'NOT_PENDING', message: 'Connection is not pending' });
    await this.prisma.connection.delete({ where: { id: connectionId } });
  }

  async withdraw(userId: string, connectionId: string): Promise<void> {
    const conn = await this.prisma.connection.findUnique({ where: { id: connectionId } });
    if (!conn || conn.senderId !== userId)
      throw new NotFoundException({ code: 'NOT_FOUND', message: 'Connection not found' });
    if (conn.status !== ConnectionStatus.PENDING)
      throw new ForbiddenException({ code: 'ALREADY_ACCEPTED', message: 'Cannot withdraw an accepted connection' });
    await this.prisma.connection.delete({ where: { id: connectionId } });
  }

  async listConnections(userId: string): Promise<ConnectionItem[]> {
    const rows = await this.prisma.connection.findMany({
      where: {
        status: ConnectionStatus.ACCEPTED,
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
      include: { sender: true, receiver: true },
      orderBy: { updatedAt: 'desc' },
    });
    return rows.map((r) => ({
      id: r.id,
      status: 'ACCEPTED' as const,
      createdAt: r.createdAt.toISOString(),
      user: this.toProfile(r.senderId === userId ? r.receiver : r.sender),
    }));
  }

  async listPending(userId: string): Promise<ConnectionItem[]> {
    const rows = await this.prisma.connection.findMany({
      where: { receiverId: userId, status: ConnectionStatus.PENDING },
      include: { sender: true },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => ({
      id: r.id,
      status: 'PENDING' as const,
      createdAt: r.createdAt.toISOString(),
      user: this.toProfile(r.sender),
    }));
  }

  async statusWith(userId: string, otherId: string): Promise<ConnectionStatusResult> {
    const conn = await this.prisma.connection.findFirst({
      where: {
        OR: [
          { senderId: userId, receiverId: otherId },
          { senderId: otherId, receiverId: userId },
        ],
      },
    });
    if (!conn) return { status: 'NONE', connectionId: null, isSender: false };
    return {
      status: conn.status as 'PENDING' | 'ACCEPTED',
      connectionId: conn.id,
      isSender: conn.senderId === userId,
    };
  }

  async suggestions(userId: string, limit = 10): Promise<UserProfile[]> {
    const connected = await this.prisma.connection.findMany({
      where: { OR: [{ senderId: userId }, { receiverId: userId }] },
      select: { senderId: true, receiverId: true },
    });
    const excludeIds = new Set<string>([userId]);
    for (const c of connected) {
      excludeIds.add(c.senderId);
      excludeIds.add(c.receiverId);
    }
    const users = await this.prisma.user.findMany({
      where: { id: { notIn: [...excludeIds] } },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
    return users.map(this.toProfile);
  }

  private toProfile(u: { id: string; email: string; firstName: string; lastName: string; headline: string | null; about: string | null; avatarUrl: string | null; createdAt: Date }): UserProfile {
    return { id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName, headline: u.headline, about: u.about, avatarUrl: u.avatarUrl, createdAt: u.createdAt.toISOString() };
  }
}
