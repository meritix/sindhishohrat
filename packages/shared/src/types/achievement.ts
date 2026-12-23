export type ExamType = 'UPSC' | 'NEET' | 'JEE_MAINS' | 'JEE_ADVANCED' | 'CA' | 'CLAT' | 'GATE' | 'NDA' | 'SSC' | 'BANKING' | 'OTHER';
export type AchievementStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface AchievementUser {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  headline: string | null;
  villageOrigin: string | null;
  districtOrigin: string | null;
  stateOrigin: string | null;
  currentCity: string | null;
}

export interface AchievementItem {
  id: string;
  examType: ExamType;
  examName: string | null;
  rank: number | null;
  year: number;
  description: string | null;
  proofUrl: string | null;
  status: AchievementStatus;
  verificationNote: string | null;
  verifiedAt: string | null;
  createdAt: string;
  user: AchievementUser;
}

export const EXAM_LABELS: Record<ExamType, string> = {
  UPSC: 'UPSC Civil Services',
  NEET: 'NEET (Medical)',
  JEE_MAINS: 'JEE Mains',
  JEE_ADVANCED: 'JEE Advanced',
  CA: 'CA (Chartered Accountant)',
  CLAT: 'CLAT (Law)',
  GATE: 'GATE',
  NDA: 'NDA',
  SSC: 'SSC',
  BANKING: 'Banking Exams',
  OTHER: 'Other Exam',
};

export const EXAM_EMOJI: Record<ExamType, string> = {
  UPSC: '🏛️', NEET: '🩺', JEE_MAINS: '⚗️', JEE_ADVANCED: '🔬',
  CA: '📊', CLAT: '⚖️', GATE: '🛠️', NDA: '🎖️', SSC: '📋', BANKING: '🏦', OTHER: '🏆',
};
