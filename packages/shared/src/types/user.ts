import type { VerificationStatus } from './verification';

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  headline: string | null;
  about: string | null;
  avatarUrl: string | null;
  createdAt: string;
  verificationStatus?: VerificationStatus;
  villageOrigin?: string | null;
  districtOrigin?: string | null;
  stateOrigin?: string | null;
  currentCity?: string | null;
  isAdmin?: boolean;
}
