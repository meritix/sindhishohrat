export type InstitutionType = 'HOSTEL' | 'SCHOOL' | 'COLLEGE' | 'COACHING' | 'NGO' | 'TEMPLE' | 'BUSINESS' | 'OTHER';

export interface InstitutionCreator {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
}

export interface InstitutionItem {
  id: string;
  name: string;
  type: InstitutionType;
  description: string | null;
  address: string | null;
  city: string;
  state: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  logoUrl: string | null;
  foundedYear: number | null;
  isVerified: boolean;
  createdAt: string;
  createdBy: InstitutionCreator;
}

export const INSTITUTION_LABELS: Record<InstitutionType, string> = {
  HOSTEL: 'Hostel', SCHOOL: 'School', COLLEGE: 'College', COACHING: 'Coaching Centre',
  NGO: 'NGO / Trust', TEMPLE: 'Temple / Religious', BUSINESS: 'Business', OTHER: 'Other',
};

export const INSTITUTION_EMOJI: Record<InstitutionType, string> = {
  HOSTEL: '🏠', SCHOOL: '🏫', COLLEGE: '🎓', COACHING: '📚',
  NGO: '🤝', TEMPLE: '🛕', BUSINESS: '🏢', OTHER: '🏛️',
};
