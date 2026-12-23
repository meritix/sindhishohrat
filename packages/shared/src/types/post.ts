import type { UserProfile } from './user';

export interface PostItem {
  id: string;
  content: string;
  createdAt: string;
  author: UserProfile;
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
}

export interface CommentItem {
  id: string;
  content: string;
  createdAt: string;
  author: UserProfile;
}

export interface FeedResponse {
  posts: PostItem[];
  nextCursor: string | null;
}

export interface LikeResult {
  liked: boolean;
  likesCount: number;
}
