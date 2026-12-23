export type VerificationStatus = 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface VerificationInfo {
  status: VerificationStatus;
  villageOrigin?: string | null;
  districtOrigin?: string | null;
  stateOrigin?: string | null;
  currentCity?: string | null;
  panchayatName?: string | null;
  verificationDocUrl?: string | null;
  verificationNote?: string | null;
  verifiedAt?: string | null;
}

export interface VerificationSubmitDto {
  villageOrigin: string;
  districtOrigin: string;
  stateOrigin: string;
  currentCity: string;
  panchayatName?: string;
}

export interface AdminVerificationItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string | null;
  verificationStatus: VerificationStatus;
  villageOrigin?: string | null;
  districtOrigin?: string | null;
  stateOrigin?: string | null;
  currentCity?: string | null;
  panchayatName?: string | null;
  verificationDocUrl?: string | null;
  verificationNote?: string | null;
  createdAt: string;
  updatedAt: string;
}
