import type { UserProfile } from './user';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

export interface RefreshResult {
  accessToken: string;
}
