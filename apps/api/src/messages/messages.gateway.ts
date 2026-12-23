import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { MessagesService } from './messages.service';
import type { SendMessagePayload, TypingPayload } from '@ss/shared';

interface AuthSocket extends Socket {
  userId?: string;
}

@WebSocketGateway({
  cors: { origin: process.env['WEB_URL'] ?? 'http://localhost:5173', credentials: true },
  namespace: '/chat',
})
export class MessagesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;

  constructor(
    private jwt: JwtService,
    private messages: MessagesService,
  ) {}

  async handleConnection(client: AuthSocket) {
    try {
      const token = client.handshake.auth['token'] as string | undefined;
      if (!token) { client.disconnect(); return; }
      const payload = this.jwt.verify<{ sub: string }>(token, { secret: process.env['JWT_ACCESS_SECRET'] });
      client.userId = payload.sub;
      // Join a personal room so we can push events to this user from anywhere
      await client.join(`user:${payload.sub}`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(_client: AuthSocket) {
    // nothing to clean up for now
  }

  @SubscribeMessage('message:send')
  async handleSend(@ConnectedSocket() client: AuthSocket, @MessageBody() payload: SendMessagePayload) {
    if (!client.userId) return;
    const message = await this.messages.sendMessage(client.userId, payload.conversationId, { content: payload.content });
    // Emit to everyone in that conversation room (including sender)
    this.server.to(`conv:${payload.conversationId}`).emit('message:new', message);
  }

  @SubscribeMessage('conversation:join')
  async handleJoin(@ConnectedSocket() client: AuthSocket, @MessageBody() payload: { conversationId: string }) {
    if (!client.userId) return;
    // The service call will throw if not a participant — catch silently
    try {
      await this.messages.markRead(client.userId, payload.conversationId);
      await client.join(`conv:${payload.conversationId}`);
    } catch { /* not a participant */ }
  }

  @SubscribeMessage('conversation:leave')
  async handleLeave(@ConnectedSocket() client: AuthSocket, @MessageBody() payload: { conversationId: string }) {
    await client.leave(`conv:${payload.conversationId}`);
  }

  @SubscribeMessage('typing:start')
  handleTypingStart(@ConnectedSocket() client: AuthSocket, @MessageBody() payload: TypingPayload) {
    if (!client.userId) return;
    client.to(`conv:${payload.conversationId}`).emit('typing:start', { userId: client.userId, conversationId: payload.conversationId });
  }

  @SubscribeMessage('typing:stop')
  handleTypingStop(@ConnectedSocket() client: AuthSocket, @MessageBody() payload: TypingPayload) {
    if (!client.userId) return;
    client.to(`conv:${payload.conversationId}`).emit('typing:stop', { userId: client.userId, conversationId: payload.conversationId });
  }

  // Called from MessagesService after a message is saved — push to all participants' personal rooms
  emitToUser(userId: string, event: string, data: unknown) {
    this.server.to(`user:${userId}`).emit(event, data);
  }
}
