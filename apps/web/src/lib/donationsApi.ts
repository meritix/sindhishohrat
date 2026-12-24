import { api } from './api';
import type { CampaignItem, CampaignDetail, DonationItem } from '@ss/shared';

interface CampaignListResult { campaigns: CampaignItem[]; nextCursor: string | null; }

export const donationsApi = {
  list: (cursor?: string) => {
    const p = cursor ? `?cursor=${cursor}` : '';
    return api.get<{ data: CampaignListResult }>(`/campaigns${p}`).then(r => r.data.data);
  },
  mine: () =>
    api.get<{ data: CampaignItem[] }>('/campaigns/mine').then(r => r.data.data),
  getOne: (id: string) =>
    api.get<{ data: CampaignDetail }>(`/campaigns/${id}`).then(r => r.data.data),
  create: (dto: { title: string; description: string; goalAmount?: number; endDate?: string }, image?: File) => {
    const form = new FormData();
    Object.entries(dto).forEach(([k, v]) => v !== undefined && form.append(k, String(v)));
    if (image) form.append('image', image);
    return api.post<{ data: CampaignItem }>('/campaigns', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data.data);
  },
  donate: (id: string, amount: number, message?: string, isAnonymous?: boolean) =>
    api.post<{ data: DonationItem }>(`/campaigns/${id}/donate`, { amount, message, isAnonymous }).then(r => r.data.data),
  complete: (id: string) => api.post(`/campaigns/${id}/complete`),
  cancel: (id: string) => api.post(`/campaigns/${id}/cancel`),
};
