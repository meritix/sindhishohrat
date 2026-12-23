import { api } from './api';
import type { NotificationItem } from '@ss/shared';

export const notificationsApi = {
  list: () =>
    api.get<{ data: NotificationItem[] }>('/notifications').then((r) => r.data.data),

  unreadCount: () =>
    api.get<{ data: number }>('/notifications/unread-count').then((r) => r.data.data),

  markRead: (id: string) =>
    api.post(`/notifications/${id}/read`),

  markAllRead: () =>
    api.post('/notifications/read-all'),
};
