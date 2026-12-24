import { api } from './api';
import type { DirectoryItem } from '@ss/shared';

interface ListResult { listings: DirectoryItem[]; nextCursor: string | null; }

export const directoryApi = {
  list: (opts?: { cursor?: string; category?: string; city?: string; q?: string }) => {
    const p = new URLSearchParams();
    if (opts?.cursor)   p.set('cursor',   opts.cursor);
    if (opts?.category) p.set('category', opts.category);
    if (opts?.city)     p.set('city',     opts.city);
    if (opts?.q)        p.set('q',        opts.q);
    return api.get<{ data: ListResult }>(`/directory?${p}`).then(r => r.data.data);
  },
  cities: () =>
    api.get<{ data: string[] }>('/directory/cities').then(r => r.data.data),
  mine: () =>
    api.get<{ data: DirectoryItem[] }>('/directory/mine').then(r => r.data.data),
  getOne: (id: string) =>
    api.get<{ data: DirectoryItem }>(`/directory/${id}`).then(r => r.data.data),
  create: (dto: Partial<DirectoryItem> & { name: string; city: string; category: string }) =>
    api.post<{ data: DirectoryItem }>('/directory', dto).then(r => r.data.data),
  update: (id: string, dto: Partial<DirectoryItem>) =>
    api.patch<{ data: DirectoryItem }>(`/directory/${id}`, dto).then(r => r.data.data),
  verify: (id: string) =>
    api.post<{ data: DirectoryItem }>(`/directory/${id}/verify`, {}).then(r => r.data.data),
  remove: (id: string) => api.delete(`/directory/${id}`).then(r => r.data),
};
