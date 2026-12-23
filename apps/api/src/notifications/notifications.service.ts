import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MessagesGateway } from '../messages/messages.gateway';
import type { NotificationItem, UserProfile } from '@ss/shared';

@Injectable()
export class NotificationsService {
  constructor(
    private prisma: PrismaService,
    private gateway: MessagesGateway,
  ) {}

  async create(params: {
    userId: string;
    actorId: string;
    type: 'CONNECTION_REQUEST' | 'CONNECTION_ACCEPTED' | 'POST_LIKE' | 'POST_COMMENT';
    entityId?: string;
    body: string;
  }): Promise<void> {
    // Don't notify yourself
    if (params.userId === params.actorId) return;

    const notif = await this.prisma.notification.create({
      data: {
        userId: params.userId,
        actorId: params.actorId,
        type: params.type,
        entityId: params.entityId ?? null,
        body: params.body,
      },
      include: { actor: true },
    });

    // Push live via the existing /chat socket user room
    this.gateway.emitToUser(params.userId, 'notification:new', this.toItem(notif));
  }

  async list(userId: string): Promise<NotificationItem[]> {
    const rows = await this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { actor: true },
    });
    return rows.map((n) => this.toItem(n));
  }

  async unreadCount(userId: string): Promise<number> {
    return this.prisma.notification.count({ where: { userId, read: false } });
  }

  async markRead(userId: string, notifId: string): Promise<void> {
    await this.prisma.notification.updateMany({
      where: { id: notifId, userId },
      data: { read: true },
    });
  }

  async markAllRead(userId: string): Promise<void> {
    await this.prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  }

  private toProfile(u: { id: string; email: string; firstName: string; lastName: string; headline: string | null; about: string | null; avatarUrl: string | null; createdAt: Date }): UserProfile {
    return { id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName, headline: u.headline, about: u.about, avatarUrl: u.avatarUrl, createdAt: u.createdAt.toISOString() };
  }

  private toItem(n: { id: string; type: 'CONNECTION_REQUEST' | 'CONNECTION_ACCEPTED' | 'POST_LIKE' | 'POST_COMMENT'; body: string; entityId: string | null; read: boolean; createdAt: Date; actor: Parameters<NotificationsService['toProfile']>[0] }): NotificationItem {
    return { id: n.id, type: n.type, body: n.body, entityId: n.entityId, read: n.read, createdAt: n.createdAt.toISOString(), actor: this.toProfile(n.actor) };
  }
}
