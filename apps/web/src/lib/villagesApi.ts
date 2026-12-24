import { api } from './api';
import type { VillageItem, VillageDetail } from '@ss/shared';

export const villagesApi = {
  leaderboard: (state?: string) => {
    const p = state ? `?state=${encodeURIComponent(state)}` : '';
    return api.get<{ data: VillageItem[] }>(`/villages${p}`).then(r => r.data.data);
  },
  states: () =>
    api.get<{ data: string[] }>('/villages/states').then(r => r.data.data),
  search: (q: string) =>
    api.get<{ data: VillageItem[] }>(`/villages/search?q=${encodeURIComponent(q)}`).then(r => r.data.data),
  getOne: (id: string) =>
    api.get<{ data: VillageDetail }>(`/villages/${id}`).then(r => r.data.data),
  link: (villageId: string) =>
    api.post('/villages/link', { villageId }),
};
