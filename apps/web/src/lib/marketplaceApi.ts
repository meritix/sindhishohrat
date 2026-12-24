import { api } from './api';
import type { MarketItem } from '@ss/shared';

interface ListResult { listings: MarketItem[]; nextCursor: string | null; }

export const marketplaceApi = {
  list: (opts?: { cursor?: string; category?: string; type?: string; city?: string; q?: string; status?: string }) => {
    const p = new URLSearchParams();
    if (opts?.cursor)   p.set('cursor',   opts.cursor);
    if (opts?.category) p.set('category', opts.category);
    if (opts?.type)     p.set('type',     opts.type);
    if (opts?.city)     p.set('city',     opts.city);
    if (opts?.q)        p.set('q',        opts.q);
    if (opts?.status)   p.set('status',   opts.status);
    return api.get<{ data: ListResult }>(`/marketplace?${p}`).then(r => r.data.data);
  },
  mine: () =>
    api.get<{ data: MarketItem[] }>('/marketplace/mine').then(r => r.data.data),
  getOne: (id: string) =>
    api.get<{ data: MarketItem }>(`/marketplace/${id}`).then(r => r.data.data),
  create: (dto: {
    title: string; description: string; type?: string; category?: string;
    condition?: string; price?: number; currency?: string;
    images?: string; city: string; state?: string; phone?: string;
  }) => api.post<{ data: MarketItem }>('/marketplace', dto).then(r => r.data.data),
  update: (id: string, dto: { status?: string; title?: string; description?: string; price?: number; images?: string; phone?: string }) =>
    api.patch<{ data: MarketItem }>(`/marketplace/${id}`, dto).then(r => r.data.data),
  remove: (id: string) => api.delete(`/marketplace/${id}`).then(r => r.data),
};
