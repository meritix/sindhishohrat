import { api } from './api';
import type { VerificationInfo, VerificationSubmitDto, AdminVerificationItem } from '@ss/shared';

export const verificationApi = {
  submit: (dto: VerificationSubmitDto, docFile?: File) => {
    const form = new FormData();
    Object.entries(dto).forEach(([k, v]) => v && form.append(k, v));
    if (docFile) form.append('doc', docFile);
    return api.post<{ data: VerificationInfo }>('/verification/submit', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data.data);
  },

  getStatus: () =>
    api.get<{ data: VerificationInfo }>('/verification/status').then(r => r.data.data),

  // admin
  adminStats: () =>
    api.get<{ data: { totalUsers: number; pendingVerification: number; verifiedUsers: number } }>('/admin/stats').then(r => r.data.data),

  adminQueue: (status: 'PENDING' | 'ALL' = 'PENDING') =>
    api.get<{ data: AdminVerificationItem[] }>(`/admin/verification?status=${status}`).then(r => r.data.data),

  approve: (userId: string) =>
    api.post<{ data: AdminVerificationItem }>(`/admin/verification/${userId}/approve`).then(r => r.data.data),

  reject: (userId: string, note: string) =>
    api.post<{ data: AdminVerificationItem }>(`/admin/verification/${userId}/reject`, { note }).then(r => r.data.data),
};
