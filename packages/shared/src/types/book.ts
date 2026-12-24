export type BookCondition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR';
export type BookStatus = 'AVAILABLE' | 'SOLD';

export interface BookSeller {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  headline: string | null;
  currentCity: string | null;
}

export interface BookItem {
  id: string;
  title: string;
  author: string | null;
  subject: string | null;
  condition: BookCondition;
  price: number;
  sellerNote: string | null;
  imageUrl: string | null;
  status: BookStatus;
  createdAt: string;
  seller: BookSeller;
}

export const CONDITION_LABELS: Record<BookCondition, string> = {
  NEW: 'New', LIKE_NEW: 'Like New', GOOD: 'Good', FAIR: 'Fair',
};

export const CONDITION_COLORS: Record<BookCondition, string> = {
  NEW: 'bg-emerald-100 text-emerald-700',
  LIKE_NEW: 'bg-blue-100 text-blue-700',
  GOOD: 'bg-amber-100 text-amber-700',
  FAIR: 'bg-slate-100 text-slate-600',
};

export const BOOK_SUBJECTS = [
  'UPSC / IAS', 'SSC / CGL', 'NEET', 'JEE', 'Class 10', 'Class 12',
  'Engineering', 'Medical', 'Commerce', 'Arts', 'Law', 'MBA / CAT', 'Other',
];
