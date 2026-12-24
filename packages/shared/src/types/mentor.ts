import type { ExamType } from './achievement';

export type MentorRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'ENDED';

export interface MentorUser {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  headline: string | null;
  currentCity: string | null;
  villageOrigin: string | null;
  districtOrigin: string | null;
  verificationStatus?: string;
  achievements: { id: string; examType: ExamType; examName: string | null; rank: number | null; year: number }[];
}

export interface MentorProfile {
  id: string;
  subjects: string[];
  bio: string | null;
  availability: string | null;
  maxMentees: number;
  isActive: boolean;
  createdAt: string;
  user: MentorUser;
}

export interface MentorRequestItem {
  id: string;
  message: string;
  status: MentorRequestStatus;
  createdAt: string;
  updatedAt: string;
  mentor: { id: string; firstName: string; lastName: string; avatarUrl: string | null; headline: string | null };
  mentee: { id: string; firstName: string; lastName: string; avatarUrl: string | null; headline: string | null };
}

export const MENTOR_SUBJECTS = [
  'UPSC', 'NEET', 'JEE', 'CA', 'CLAT', 'GATE', 'NDA', 'SSC', 'BANKING',
  'Career Guidance', 'Entrepreneurship', 'Technology', 'Finance', 'Law', 'Medicine', 'Other',
] as const;

export type MentorSubject = typeof MENTOR_SUBJECTS[number];
