import { api } from './api';
import type { ConversationItem, ConversationMessagesResponse, MessageItem } from '@ss/shared';

const BASE = '/conversations';

export const messagesApi = {
  getOrCreate: (otherUserId: string) =>
    api.post<{ data: ConversationItem }>(BASE, { otherUserId }).then((r) => r.data.data),

  list: () =>
    api.get<{ data: ConversationItem[] }>(BASE).then((r) => r.data.data),

  getMessages: (conversationId: string, cursor?: string) =>
    api.get<{ data: ConversationMessagesResponse }>(`${BASE}/${conversationId}/messages${cursor ? `?cursor=${cursor}` : ''}`).then((r) => r.data.data),

  send: (conversationId: string, content: string) =>
    api.post<{ data: MessageItem }>(`${BASE}/${conversationId}/messages`, { content }).then((r) => r.data.data),

  markRead: (conversationId: string) =>
    api.post(`${BASE}/${conversationId}/read`),
};
