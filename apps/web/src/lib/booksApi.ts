import { api } from './api';
import type { BookItem } from '@ss/shared';

interface BookListResult { books: BookItem[]; nextCursor: string | null; }

export const booksApi = {
  list: (opts?: { subject?: string; condition?: string; cursor?: string; freeOnly?: boolean }) => {
    const p = new URLSearchParams();
    if (opts?.subject) p.set('subject', opts.subject);
    if (opts?.condition) p.set('condition', opts.condition);
    if (opts?.cursor) p.set('cursor', opts.cursor);
    if (opts?.freeOnly) p.set('free', 'true');
    return api.get<{ data: BookListResult }>(`/books?${p}`).then(r => r.data.data);
  },
  search: (q: string) =>
    api.get<{ data: BookItem[] }>(`/books/search?q=${encodeURIComponent(q)}`).then(r => r.data.data),
  mine: () =>
    api.get<{ data: BookItem[] }>('/books/mine').then(r => r.data.data),
  getOne: (id: string) =>
    api.get<{ data: BookItem }>(`/books/${id}`).then(r => r.data.data),
  create: (dto: { title: string; author?: string; subject?: string; condition?: string; price?: number; sellerNote?: string }, image?: File) => {
    const form = new FormData();
    Object.entries(dto).forEach(([k, v]) => v !== undefined && form.append(k, String(v)));
    if (image) form.append('image', image);
    return api.post<{ data: BookItem }>('/books', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data.data);
  },
  markSold: (id: string) => api.post(`/books/${id}/sold`),
  delete: (id: string) => api.delete(`/books/${id}`),
};
