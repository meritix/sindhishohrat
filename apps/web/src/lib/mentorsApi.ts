import { api } from './api';
import type { MentorProfile, MentorRequestItem } from '@ss/shared';

interface ListResult { mentors: MentorProfile[]; nextCursor: string | null; }

export const mentorsApi = {
  list: (subject?: string, cursor?: string) => {
    const p = new URLSearchParams();
    if (subject) p.set('subject', subject);
    if (cursor) p.set('cursor', cursor);
    return api.get<{ data: ListResult }>(`/mentors?${p}`).then(r => r.data.data);
  },
  getProfile: (userId: string) =>
    api.get<{ data: MentorProfile | null }>(`/mentors/${userId}`).then(r => r.data.data),
  myProfile: () =>
    api.get<{ data: MentorProfile | null }>('/mentors/me/profile').then(r => r.data.data),
  upsertProfile: (dto: { subjects: string[]; bio?: string; availability?: string; maxMentees?: number; isActive?: boolean }) =>
    api.put<{ data: MentorProfile }>('/mentors/me/profile', dto).then(r => r.data.data),
  deleteProfile: () => api.delete('/mentors/me/profile'),
  sendRequest: (mentorId: string, message: string) =>
    api.post<{ data: MentorRequestItem }>('/mentors/requests', { mentorId, message }).then(r => r.data.data),
  updateRequest: (id: string, status: 'ACCEPTED' | 'REJECTED' | 'ENDED') =>
    api.put<{ data: MentorRequestItem }>(`/mentors/requests/${id}`, { status }).then(r => r.data.data),
  incoming: () =>
    api.get<{ data: MentorRequestItem[] }>('/mentors/me/incoming').then(r => r.data.data),
  outgoing: () =>
    api.get<{ data: MentorRequestItem[] }>('/mentors/me/outgoing').then(r => r.data.data),
  requestStatus: (mentorId: string) =>
    api.get<{ data: MentorRequestItem | null }>(`/mentors/status/${mentorId}`).then(r => r.data.data),
};
