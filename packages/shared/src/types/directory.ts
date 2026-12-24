export type DirectoryCategory =
  | 'RESTAURANT' | 'SHOP' | 'DOCTOR' | 'LAWYER'
  | 'CA_FINANCE' | 'REAL_ESTATE' | 'TRAVEL' | 'EDUCATION'
  | 'TECHNOLOGY' | 'BEAUTY' | 'EVENTS_VENUE' | 'OTHER';

export interface DirectoryOwner {
  id: string;
  firstName: string;
  lastName: string;
  headline: string | null;
  avatarUrl: string | null;
}

export interface DirectoryItem {
  id: string;
  name: string;
  description: string | null;
  category: DirectoryCategory;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  city: string;
  state: string | null;
  country: string;
  logoUrl: string | null;
  coverUrl: string | null;
  tags: string | null;
  isVerified: boolean;
  createdAt: string;
  owner: DirectoryOwner;
}

export const DIR_CATEGORY_LABELS: Record<DirectoryCategory, string> = {
  RESTAURANT:   'Restaurant & Food',
  SHOP:         'Shop & Retail',
  DOCTOR:       'Doctor & Health',
  LAWYER:       'Lawyer & Legal',
  CA_FINANCE:   'CA & Finance',
  REAL_ESTATE:  'Real Estate',
  TRAVEL:       'Travel & Tours',
  EDUCATION:    'Education & Coaching',
  TECHNOLOGY:   'Technology & IT',
  BEAUTY:       'Beauty & Wellness',
  EVENTS_VENUE: 'Events & Venue',
  OTHER:        'Other',
};

export const DIR_CATEGORY_EMOJI: Record<DirectoryCategory, string> = {
  RESTAURANT:   '🍽️',
  SHOP:         '🛍️',
  DOCTOR:       '🏥',
  LAWYER:       '⚖️',
  CA_FINANCE:   '💰',
  REAL_ESTATE:  '🏠',
  TRAVEL:       '✈️',
  EDUCATION:    '📚',
  TECHNOLOGY:   '💻',
  BEAUTY:       '💅',
  EVENTS_VENUE: '🎪',
  OTHER:        '📋',
};

export const DIR_CATEGORY_COLORS: Record<DirectoryCategory, string> = {
  RESTAURANT:   'bg-orange-100 text-orange-700',
  SHOP:         'bg-pink-100 text-pink-700',
  DOCTOR:       'bg-green-100 text-green-700',
  LAWYER:       'bg-slate-100 text-slate-700',
  CA_FINANCE:   'bg-yellow-100 text-yellow-700',
  REAL_ESTATE:  'bg-teal-100 text-teal-700',
  TRAVEL:       'bg-sky-100 text-sky-700',
  EDUCATION:    'bg-blue-100 text-blue-700',
  TECHNOLOGY:   'bg-indigo-100 text-indigo-700',
  BEAUTY:       'bg-rose-100 text-rose-700',
  EVENTS_VENUE: 'bg-violet-100 text-violet-700',
  OTHER:        'bg-gray-100 text-gray-700',
};
