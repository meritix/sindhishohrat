import { api } from './api';
import type { PostItem, CommentItem, FeedResponse, LikeResult } from '@ss/shared';

export const postsApi = {
  create: (content: string) =>
    api.post<{ data: PostItem }>('/posts', { content }).then((r) => r.data.data),

  getFeed: (cursor?: string) =>
    api.get<{ data: FeedResponse }>(`/posts/feed${cursor ? `?cursor=${cursor}` : ''}`).then((r) => r.data.data),

  getComments: (postId: string) =>
    api.get<{ data: CommentItem[] }>(`/posts/${postId}/comments`).then((r) => r.data.data),

  deletePost: (postId: string) =>
    api.delete(`/posts/${postId}`),

  toggleLike: (postId: string) =>
    api.post<{ data: LikeResult }>(`/posts/${postId}/like`).then((r) => r.data.data),

  addComment: (postId: string, content: string) =>
    api.post<{ data: CommentItem }>(`/posts/${postId}/comments`, { content }).then((r) => r.data.data),

  deleteComment: (postId: string, commentId: string) =>
    api.delete(`/posts/${postId}/comments/${commentId}`),
};
