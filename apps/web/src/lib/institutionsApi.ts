import { api } from './api';
import type { InstitutionItem, InstitutionType } from '@ss/shared';

interface ListResult { institutions: InstitutionItem[]; nextCursor: string | null; }

export const institutionsApi = {
  list: (params?: { type?: InstitutionType; city?: string; state?: string; cursor?: string }) => {
    const p = new URLSearchParams();
    if (params?.type) p.set('type', params.type);
    if (params?.city) p.set('city', params.city);
    if (params?.state) p.set('state', params.state);
    if (params?.cursor) p.set('cursor', params.cursor);
    return api.get<{ data: ListResult }>(`/institutions?${p}`).then(r => r.data.data);
  },
  search: (q: string) =>
    api.get<{ data: InstitutionItem[] }>(`/institutions/search?q=${encodeURIComponent(q)}`).then(r => r.data.data),
  getOne: (id: string) =>
    api.get<{ data: InstitutionItem }>(`/institutions/${id}`).then(r => r.data.data),
  create: (dto: Record<string, string | number | undefined>, logoFile?: File) => {
    const form = new FormData();
    Object.entries(dto).forEach(([k, v]) => v !== undefined && form.append(k, String(v)));
    if (logoFile) form.append('logo', logoFile);
    return api.post<{ data: InstitutionItem }>('/institutions', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data.data);
  },
  adminPending: () =>
    api.get<{ data: InstitutionItem[] }>('/institutions/admin/pending').then(r => r.data.data),
  adminVerify: (id: string, isVerified: boolean) =>
    api.post<{ data: InstitutionItem }>(`/institutions/${id}/verify`, { isVerified }).then(r => r.data.data),
  delete: (id: string) => api.delete(`/institutions/${id}`),
};
