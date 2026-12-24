import type { ExamType } from './achievement';

export interface VillageItem {
  id: string;
  name: string;
  district: string;
  state: string;
  panchayatRef: string | null;
  population: number | null;
  description: string | null;
  residentCount: number;
  createdAt: string;
}

export interface VillageResident {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  headline: string | null;
  currentCity: string | null;
  achievements: { id: string; examType: ExamType; examName: string | null; rank: number | null; year: number }[];
}

export interface VillageDetail extends VillageItem {
  residents: VillageResident[];
}
