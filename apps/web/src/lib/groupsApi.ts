import { api } from './api';
import type { GroupItem, GroupDetail, GroupPostItem, GroupType } from '@ss/shared';

interface GroupListResult { groups: GroupItem[]; nextCursor: string | null; }
interface PostListResult { posts: GroupPostItem[]; nextCursor: string | null; }

export const groupsApi = {
  list: (type?: GroupType, cursor?: string) => {
    const p = new URLSearchParams();
    if (type) p.set('type', type);
    if (cursor) p.set('cursor', cursor);
    return api.get<{ data: GroupListResult }>(`/groups?${p}`).then(r => r.data.data);
  },
  search: (q: string) =>
    api.get<{ data: GroupItem[] }>(`/groups/search?q=${encodeURIComponent(q)}`).then(r => r.data.data),
  mine: () =>
    api.get<{ data: GroupItem[] }>('/groups/mine').then(r => r.data.data),
  getOne: (id: string) =>
    api.get<{ data: GroupDetail }>(`/groups/${id}`).then(r => r.data.data),
  create: (dto: { name: string; description?: string; type?: string; isPrivate?: boolean }, coverFile?: File) => {
    const form = new FormData();
    Object.entries(dto).forEach(([k, v]) => v !== undefined && form.append(k, String(v)));
    if (coverFile) form.append('cover', coverFile);
    return api.post<{ data: GroupItem }>('/groups', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data.data);
  },
  join: (id: string) => api.post(`/groups/${id}/join`),
  leave: (id: string) => api.delete(`/groups/${id}/leave`),
  getPosts: (id: string, cursor?: string) => {
    const p = cursor ? `?cursor=${cursor}` : '';
    return api.get<{ data: PostListResult }>(`/groups/${id}/posts${p}`).then(r => r.data.data);
  },
  createPost: (id: string, content: string) =>
    api.post<{ data: GroupPostItem }>(`/groups/${id}/posts`, { content }).then(r => r.data.data),
  deletePost: (groupId: string, postId: string) =>
    api.delete(`/groups/${groupId}/posts/${postId}`),
};
