export type PollCategory = 'GENERAL' | 'EDUCATION' | 'CULTURE' | 'EVENTS' | 'VILLAGE' | 'ECONOMY';

export interface PollAuthor {
  id: string;
  firstName: string;
  lastName: string;
  headline: string | null;
  avatarUrl: string | null;
}

export interface PollOptionResult {
  id: string;
  text: string;
  order: number;
  voteCount: number;
  percent: number;
}

export interface PollItem {
  id: string;
  question: string;
  description: string | null;
  category: PollCategory;
  isMultiple: boolean;
  endsAt: string | null;
  isActive: boolean;
  createdAt: string;
  author: PollAuthor;
  options: PollOptionResult[];
  totalVotes: number;
  userVoteOptionIds: string[];
  hasVoted: boolean;
}

export const POLL_CATEGORY_LABELS: Record<PollCategory, string> = {
  GENERAL:   'General',
  EDUCATION: 'Education',
  CULTURE:   'Culture',
  EVENTS:    'Events',
  VILLAGE:   'Village',
  ECONOMY:   'Economy',
};

export const POLL_CATEGORY_COLORS: Record<PollCategory, string> = {
  GENERAL:   'bg-slate-100 text-slate-700',
  EDUCATION: 'bg-blue-100 text-blue-700',
  CULTURE:   'bg-amber-100 text-amber-700',
  EVENTS:    'bg-violet-100 text-violet-700',
  VILLAGE:   'bg-emerald-100 text-emerald-700',
  ECONOMY:   'bg-orange-100 text-orange-700',
};

export const POLL_CATEGORY_EMOJI: Record<PollCategory, string> = {
  GENERAL:   '💬',
  EDUCATION: '📚',
  CULTURE:   '🎭',
  EVENTS:    '📅',
  VILLAGE:   '🏘️',
  ECONOMY:   '💼',
};
