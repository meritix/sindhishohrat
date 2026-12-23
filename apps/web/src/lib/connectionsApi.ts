import { api } from './api';
import type { ConnectionItem, ConnectionStatusResult, UserProfile } from '@ss/shared';

export const connectionsApi = {
  send: (receiverId: string) =>
    api.post<{ data: ConnectionItem }>('/connections', { receiverId }).then((r) => r.data.data),

  accept: (id: string) =>
    api.post<{ data: ConnectionItem }>(`/connections/${id}/accept`).then((r) => r.data.data),

  reject: (id: string) =>
    api.delete(`/connections/${id}/reject`),

  withdraw: (id: string) =>
    api.delete(`/connections/${id}/withdraw`),

  list: () =>
    api.get<{ data: ConnectionItem[] }>('/connections').then((r) => r.data.data),

  pending: () =>
    api.get<{ data: ConnectionItem[] }>('/connections/pending').then((r) => r.data.data),

  suggestions: (limit = 10) =>
    api.get<{ data: UserProfile[] }>(`/connections/suggestions?limit=${limit}`).then((r) => r.data.data),

  statusWith: (otherId: string) =>
    api.get<{ data: ConnectionStatusResult }>(`/connections/status/${otherId}`).then((r) => r.data.data),
};
