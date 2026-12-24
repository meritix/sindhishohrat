export type ListingType = 'SELL' | 'BUY' | 'EXCHANGE' | 'FREE';
export type ListingCondition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR' | 'POOR';
export type ListingStatus = 'AVAILABLE' | 'RESERVED' | 'SOLD';
export type MarketCategory =
  | 'ELECTRONICS' | 'FURNITURE' | 'CLOTHING' | 'VEHICLES'
  | 'PROPERTY' | 'BOOKS' | 'FOOD' | 'SERVICES' | 'MATRIMONIAL' | 'OTHER';

export interface MarketSeller {
  id: string;
  firstName: string;
  lastName: string;
  headline: string | null;
  avatarUrl: string | null;
}

export interface MarketItem {
  id: string;
  title: string;
  description: string;
  type: ListingType;
  category: MarketCategory;
  condition: ListingCondition | null;
  price: number | null;
  currency: string;
  images: string | null;
  city: string;
  state: string | null;
  phone: string | null;
  status: ListingStatus;
  createdAt: string;
  seller: MarketSeller;
}

export const LISTING_TYPE_LABELS: Record<ListingType, string> = {
  SELL:     'For Sale',
  BUY:      'Wanted',
  EXCHANGE: 'Exchange',
  FREE:     'Free',
};

export const LISTING_TYPE_COLORS: Record<ListingType, string> = {
  SELL:     'bg-blue-100 text-blue-700',
  BUY:      'bg-purple-100 text-purple-700',
  EXCHANGE: 'bg-amber-100 text-amber-700',
  FREE:     'bg-emerald-100 text-emerald-700',
};

export const LISTING_CONDITION_LABELS: Record<ListingCondition, string> = {
  NEW:      'Brand New',
  LIKE_NEW: 'Like New',
  GOOD:     'Good',
  FAIR:     'Fair',
  POOR:     'Poor',
};

export const MARKET_CATEGORY_LABELS: Record<MarketCategory, string> = {
  ELECTRONICS: 'Electronics',
  FURNITURE:   'Furniture & Home',
  CLOTHING:    'Clothing & Fashion',
  VEHICLES:    'Vehicles',
  PROPERTY:    'Property',
  BOOKS:       'Books & Education',
  FOOD:        'Food & Groceries',
  SERVICES:    'Services',
  MATRIMONIAL: 'Matrimonial',
  OTHER:       'Other',
};

export const MARKET_CATEGORY_EMOJI: Record<MarketCategory, string> = {
  ELECTRONICS: '📱',
  FURNITURE:   '🛋️',
  CLOTHING:    '👗',
  VEHICLES:    '🚗',
  PROPERTY:    '🏠',
  BOOKS:       '📚',
  FOOD:        '🍱',
  SERVICES:    '🔧',
  MATRIMONIAL: '💍',
  OTHER:       '📦',
};

export const STATUS_COLORS: Record<ListingStatus, string> = {
  AVAILABLE: 'bg-emerald-100 text-emerald-700',
  RESERVED:  'bg-amber-100 text-amber-700',
  SOLD:      'bg-red-100 text-red-600',
};
