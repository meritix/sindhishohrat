import type { UserProfile } from './user';

export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  location: string | null;
  startMonth: number;
  startYear: number;
  endMonth: number | null;
  endYear: number | null;
  current: boolean;
  description: string | null;
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string | null;
  field: string | null;
  startYear: number;
  endYear: number | null;
  current: boolean;
  description: string | null;
}

export interface SkillItem {
  id: string;
  name: string;
}

export interface FullProfile extends UserProfile {
  experiences: ExperienceItem[];
  educations: EducationItem[];
  skills: SkillItem[];
}
