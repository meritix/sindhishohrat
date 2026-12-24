import { api } from './api';
import type { NewsItem, NewsDetail } from '@ss/shared';

interface NewsListResult { articles: NewsItem[]; nextCursor: string | null; }

export const newsApi = {
  list: (cursor?: string) => {
    const p = new URLSearchParams();
    if (cursor) p.set('cursor', cursor);
    return api.get<{ data: NewsListResult }>(`/news?${p}`).then(r => r.data.data);
  },
  search: (q: string) =>
    api.get<{ data: { articles: NewsItem[] } }>(`/news/search?q=${encodeURIComponent(q)}`).then(r => r.data.data),
  getOne: (id: string) =>
    api.get<{ data: NewsDetail }>(`/news/${id}`).then(r => r.data.data),
  create: (dto: { title: string; body: string; excerpt?: string; category?: string; coverImageUrl?: string; isPinned?: boolean }) =>
    api.post<{ data: NewsDetail }>('/news', dto).then(r => r.data.data),
  pin: (id: string) => api.patch(`/news/${id}/pin`, {}).then(r => r.data),
  unpin: (id: string) => api.patch(`/news/${id}/unpin`, {}).then(r => r.data),
  remove: (id: string) => api.delete(`/news/${id}`).then(r => r.data),
};
