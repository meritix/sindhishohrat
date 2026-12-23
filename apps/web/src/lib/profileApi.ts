import { api } from './api';
import type {
  FullProfile, UserProfile, ExperienceItem, EducationItem, SkillItem,
} from '@ss/shared';

// Use plain objects matching the DTOs (TS path aliases don't cross app boundaries cleanly in web)
export type ExpInput = { title: string; company: string; location?: string; startMonth: number; startYear: number; endMonth?: number; endYear?: number; current: boolean; description?: string };
export type EduInput = { school: string; degree?: string; field?: string; startYear: number; endYear?: number; current: boolean; description?: string };

export const profileApi = {
  get: (id: string) =>
    api.get<{ data: FullProfile }>(`/users/${id}`).then((r) => r.data.data),

  update: (body: { headline?: string; about?: string }) =>
    api.patch<{ data: UserProfile }>('/users/me', body).then((r) => r.data.data),

  uploadAvatar: (file: File) => {
    const fd = new FormData();
    fd.append('avatar', file);
    return api.post<{ data: { avatarUrl: string } }>('/users/me/avatar', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data.data);
  },

  addExperience: (body: ExpInput) =>
    api.post<{ data: ExperienceItem }>('/users/me/experience', body).then((r) => r.data.data),
  updateExperience: (id: string, body: Partial<ExpInput>) =>
    api.patch<{ data: ExperienceItem }>(`/users/me/experience/${id}`, body).then((r) => r.data.data),
  deleteExperience: (id: string) =>
    api.delete(`/users/me/experience/${id}`),

  addEducation: (body: EduInput) =>
    api.post<{ data: EducationItem }>('/users/me/education', body).then((r) => r.data.data),
  updateEducation: (id: string, body: Partial<EduInput>) =>
    api.patch<{ data: EducationItem }>(`/users/me/education/${id}`, body).then((r) => r.data.data),
  deleteEducation: (id: string) =>
    api.delete(`/users/me/education/${id}`),

  addSkill: (name: string) =>
    api.post<{ data: SkillItem }>('/users/me/skills', { name }).then((r) => r.data.data),
  deleteSkill: (id: string) =>
    api.delete(`/users/me/skills/${id}`),
};
