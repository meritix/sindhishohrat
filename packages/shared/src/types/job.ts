export type JobType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'FREELANCE';

export interface JobPoster {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  headline: string | null;
}

export interface JobItem {
  id: string;
  title: string;
  company: string;
  description: string;
  location: string;
  type: JobType;
  category: string | null;
  salary: string | null;
  applyUrl: string | null;
  isRemote: boolean;
  isActive: boolean;
  createdAt: string;
  postedBy: JobPoster;
}

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  FULL_TIME: 'Full Time',
  PART_TIME: 'Part Time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
  FREELANCE: 'Freelance',
};

export const JOB_TYPE_COLORS: Record<JobType, string> = {
  FULL_TIME: 'bg-blue-100 text-blue-700',
  PART_TIME: 'bg-purple-100 text-purple-700',
  CONTRACT: 'bg-amber-100 text-amber-700',
  INTERNSHIP: 'bg-emerald-100 text-emerald-700',
  FREELANCE: 'bg-pink-100 text-pink-700',
};

export const JOB_CATEGORIES = [
  'Technology', 'Engineering', 'Finance & Accounting', 'Healthcare',
  'Education', 'Sales & Marketing', 'Operations', 'Legal',
  'HR & Admin', 'Design', 'Government', 'Other',
];
