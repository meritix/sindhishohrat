import { api } from './api';
import type { JobItem } from '@ss/shared';

interface JobListResult { jobs: JobItem[]; nextCursor: string | null; }

export const jobsApi = {
  list: (opts?: { type?: string; category?: string; remote?: boolean; cursor?: string }) => {
    const p = new URLSearchParams();
    if (opts?.type) p.set('type', opts.type);
    if (opts?.category) p.set('category', opts.category);
    if (opts?.remote) p.set('remote', 'true');
    if (opts?.cursor) p.set('cursor', opts.cursor);
    return api.get<{ data: JobListResult }>(`/jobs?${p}`).then(r => r.data.data);
  },
  search: (q: string) =>
    api.get<{ data: JobItem[] }>(`/jobs/search?q=${encodeURIComponent(q)}`).then(r => r.data.data),
  mine: () =>
    api.get<{ data: JobItem[] }>('/jobs/mine').then(r => r.data.data),
  getOne: (id: string) =>
    api.get<{ data: JobItem }>(`/jobs/${id}`).then(r => r.data.data),
  create: (dto: {
    title: string; company: string; description: string; location: string;
    type?: string; category?: string; salary?: string; applyUrl?: string; isRemote?: boolean;
  }) => api.post<{ data: JobItem }>('/jobs', dto).then(r => r.data.data),
  remove: (id: string) =>
    api.delete(`/jobs/${id}`),
};
