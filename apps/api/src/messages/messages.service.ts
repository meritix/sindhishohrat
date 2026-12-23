import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { SendMessageDto } from './dto/send-message.dto';
import type { ConversationItem, MessageItem, ConversationMessagesResponse, UserProfile } from '@ss/shared';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  async getOrCreateConversation(userId: string, otherUserId: string): Promise<ConversationItem> {
    if (userId === otherUserId) {
      throw new ForbiddenException({ code: 'FORBIDDEN', message: 'Cannot message yourself' });
    }
    // Find existing conversation with exactly these two participants
    const existing = await this.prisma.conversation.findFirst({
      where: {
        participants: { every: { userId: { in: [userId, otherUserId] } } },
        AND: [
          { participants: { some: { userId } } },
          { participants: { some: { userId: otherUserId } } },
        ],
      },
      include: this.convInclude(userId),
    });

    if (existing) return this.toConversationItem(existing, userId);

    const conv = await this.prisma.conversation.create({
      data: {
        participants: {
          create: [{ userId }, { userId: otherUserId }],
        },
      },
      include: this.convInclude(userId),
    });
    return this.toConversationItem(conv, userId);
  }

  async listConversations(userId: string): Promise<ConversationItem[]> {
    const convs = await this.prisma.conversation.findMany({
      where: { participants: { some: { userId } } },
      orderBy: { updatedAt: 'desc' },
      include: this.convInclude(userId),
    });
    return convs.map((c) => this.toConversationItem(c, userId));
  }

  async getMessages(userId: string, conversationId: string, cursor?: string, limit = 20): Promise<ConversationMessagesResponse> {
    await this.assertParticipant(userId, conversationId);

    const rows = await this.prisma.message.findMany({
      where: { conversationId },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      include: { sender: true },
    });

    const hasMore = rows.length > limit;
    const messages = rows.slice(0, limit);
    return {
      messages: messages.map((m) => this.toMessageItem(m)),
      nextCursor: hasMore ? messages[messages.length - 1].id : null,
    };
  }

  async sendMessage(userId: string, conversationId: string, dto: SendMessageDto): Promise<MessageItem> {
    await this.assertParticipant(userId, conversationId);

    const message = await this.prisma.message.create({
      data: { conversationId, senderId: userId, content: dto.content },
      include: { sender: true },
    });

    // Bump conversation updatedAt and increment unread for other participants
    await this.prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });
    await this.prisma.conversationParticipant.updateMany({
      where: { conversationId, userId: { not: userId } },
      data: { unreadCount: { increment: 1 } },
    });

    return this.toMessageItem(message);
  }

  async markRead(userId: string, conversationId: string): Promise<void> {
    await this.assertParticipant(userId, conversationId);
    await this.prisma.conversationParticipant.updateMany({
      where: { conversationId, userId },
      data: { unreadCount: 0 },
    });
  }

  // --- helpers ---
  private async assertParticipant(userId: string, conversationId: string): Promise<void> {
    const participant = await this.prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    if (!participant) throw new ForbiddenException({ code: 'FORBIDDEN', message: 'Not a participant' });
  }

  private convInclude(userId: string) {
    return {
      participants: { include: { user: true } },
      messages: {
        orderBy: { createdAt: 'desc' as const },
        take: 1,
        include: { sender: true },
      },
      // unread count for this user
    } as const;
  }

  private toProfile(u: { id: string; email: string; firstName: string; lastName: string; headline: string | null; about: string | null; avatarUrl: string | null; createdAt: Date }): UserProfile {
    return { id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName, headline: u.headline, about: u.about, avatarUrl: u.avatarUrl, createdAt: u.createdAt.toISOString() };
  }

  private toMessageItem(m: { id: string; content: string; createdAt: Date; conversationId: string; sender: Parameters<MessagesService['toProfile']>[0] }): MessageItem {
    return { id: m.id, content: m.content, createdAt: m.createdAt.toISOString(), conversationId: m.conversationId, sender: this.toProfile(m.sender) };
  }

  private toConversationItem(
    conv: {
      id: string; createdAt: Date; updatedAt: Date;
      participants: Array<{ userId: string; unreadCount: number; user: Parameters<MessagesService['toProfile']>[0] }>;
      messages: Array<{ id: string; content: string; createdAt: Date; conversationId: string; sender: Parameters<MessagesService['toProfile']>[0] }>;
    },
    userId: string,
  ): ConversationItem {
    const me = conv.participants.find((p) => p.userId === userId)!;
    const other = conv.participants.find((p) => p.userId !== userId)!;
    const lastMsg = conv.messages[0] ?? null;
    return {
      id: conv.id,
      createdAt: conv.createdAt.toISOString(),
      updatedAt: conv.updatedAt.toISOString(),
      otherUser: this.toProfile(other.user),
      lastMessage: lastMsg ? this.toMessageItem(lastMsg) : null,
      unreadCount: me?.unreadCount ?? 0,
    };
  }
}
