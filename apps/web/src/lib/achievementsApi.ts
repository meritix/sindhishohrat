import { api } from './api';
import type { AchievementItem, ExamType } from '@ss/shared';

interface ListResult { achievements: AchievementItem[]; nextCursor: string | null; }

export const achievementsApi = {
  list: (params?: { examType?: ExamType; year?: number; cursor?: string }) => {
    const p = new URLSearchParams();
    if (params?.examType) p.set('examType', params.examType);
    if (params?.year) p.set('year', String(params.year));
    if (params?.cursor) p.set('cursor', params.cursor);
    return api.get<{ data: ListResult }>(`/achievements?${p}`).then(r => r.data.data);
  },

  mine: () =>
    api.get<{ data: AchievementItem[] }>('/achievements/mine').then(r => r.data.data),

  submit: (dto: Record<string, string | number | undefined>, proofFile?: File) => {
    const form = new FormData();
    Object.entries(dto).forEach(([k, v]) => v !== undefined && form.append(k, String(v)));
    if (proofFile) form.append('proof', proofFile);
    return api.post<{ data: AchievementItem }>('/achievements', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data.data);
  },

  delete: (id: string) =>
    api.delete(`/achievements/${id}`),

  // admin
  adminQueue: () =>
    api.get<{ data: AchievementItem[] }>('/achievements/admin/queue').then(r => r.data.data),

  adminApprove: (id: string) =>
    api.post<{ data: AchievementItem }>(`/achievements/admin/${id}/approve`).then(r => r.data.data),

  adminReject: (id: string, note: string) =>
    api.post<{ data: AchievementItem }>(`/achievements/admin/${id}/reject`, { note }).then(r => r.data.data),
};
