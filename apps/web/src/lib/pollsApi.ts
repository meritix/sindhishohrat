import { api } from './api';
import type { PollItem } from '@ss/shared';

interface PollListResult { polls: PollItem[]; nextCursor: string | null; }

export const pollsApi = {
  list: (opts?: { cursor?: string; category?: string }) => {
    const p = new URLSearchParams();
    if (opts?.cursor) p.set('cursor', opts.cursor);
    if (opts?.category) p.set('category', opts.category);
    return api.get<{ data: PollListResult }>(`/polls?${p}`).then(r => r.data.data);
  },
  getOne: (id: string) =>
    api.get<{ data: PollItem }>(`/polls/${id}`).then(r => r.data.data),
  create: (dto: { question: string; description?: string; category?: string; isMultiple?: boolean; endsAt?: string; options: string[] }) =>
    api.post<{ data: PollItem }>('/polls', dto).then(r => r.data.data),
  vote: (id: string, optionIds: string[]) =>
    api.post<{ data: PollItem }>(`/polls/${id}/vote`, { optionIds }).then(r => r.data.data),
  unvote: (id: string) =>
    api.delete<{ data: PollItem }>(`/polls/${id}/vote`).then(r => r.data.data),
  remove: (id: string) => api.delete(`/polls/${id}`).then(r => r.data),
};
