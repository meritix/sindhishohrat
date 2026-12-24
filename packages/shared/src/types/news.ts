export type NewsCategory = 'ANNOUNCEMENT' | 'NEWS' | 'UPDATE' | 'NOTICE' | 'ACHIEVEMENT';

export interface NewsAuthor {
  id: string;
  firstName: string;
  lastName: string;
  headline: string | null;
  avatarUrl: string | null;
}

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string | null;
  category: NewsCategory;
  coverImageUrl: string | null;
  isPinned: boolean;
  createdAt: string;
  author: NewsAuthor;
}

export interface NewsDetail extends NewsItem {
  body: string;
}

export const NEWS_CATEGORY_LABELS: Record<NewsCategory, string> = {
  ANNOUNCEMENT: 'Announcement',
  NEWS: 'News',
  UPDATE: 'Update',
  NOTICE: 'Notice',
  ACHIEVEMENT: 'Achievement',
};

export const NEWS_CATEGORY_COLORS: Record<NewsCategory, string> = {
  ANNOUNCEMENT: 'bg-blue-100 text-blue-700',
  NEWS:         'bg-slate-100 text-slate-700',
  UPDATE:       'bg-amber-100 text-amber-700',
  NOTICE:       'bg-red-100 text-red-700',
  ACHIEVEMENT:  'bg-emerald-100 text-emerald-700',
};

export const NEWS_CATEGORY_EMOJI: Record<NewsCategory, string> = {
  ANNOUNCEMENT: '📢',
  NEWS:         '📰',
  UPDATE:       '🔔',
  NOTICE:       '⚠️',
  ACHIEVEMENT:  '🏆',
};
