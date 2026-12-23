import { api } from './api';
import type { UserProfile, PostItem } from '@ss/shared';

export const searchApi = {
  people: (q: string) =>
    api.get<{ data: UserProfile[] }>(`/search/people?q=${encodeURIComponent(q)}`).then((r) => r.data.data),

  posts: (q: string) =>
    api.get<{ data: PostItem[] }>(`/search/posts?q=${encodeURIComponent(q)}`).then((r) => r.data.data),
};
