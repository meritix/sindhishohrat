import { api } from './api';
import type { EventItem, EventDetail } from '@ss/shared';

interface EventListResult { events: EventItem[]; nextCursor: string | null; }

export const eventsApi = {
  list: (opts?: { category?: string; past?: boolean; cursor?: string }) => {
    const p = new URLSearchParams();
    if (opts?.category) p.set('category', opts.category);
    if (opts?.past) p.set('past', 'true');
    if (opts?.cursor) p.set('cursor', opts.cursor);
    return api.get<{ data: EventListResult }>(`/events?${p}`).then(r => r.data.data);
  },
  search: (q: string) =>
    api.get<{ data: EventItem[] }>(`/events/search?q=${encodeURIComponent(q)}`).then(r => r.data.data),
  mine: () =>
    api.get<{ data: EventItem[] }>('/events/mine').then(r => r.data.data),
  getOne: (id: string) =>
    api.get<{ data: EventDetail }>(`/events/${id}`).then(r => r.data.data),
  create: (dto: {
    title: string; description: string; date: string; endDate?: string;
    location: string; isOnline?: boolean; eventUrl?: string;
    category?: string; maxAttendees?: number;
  }) => api.post<{ data: EventItem }>('/events', dto).then(r => r.data.data),
  register: (id: string) =>
    api.post<{ data: { registered: boolean } }>(`/events/${id}/register`).then(r => r.data.data),
  unregister: (id: string) =>
    api.delete(`/events/${id}/register`),
  cancel: (id: string) =>
    api.delete(`/events/${id}`),
};
