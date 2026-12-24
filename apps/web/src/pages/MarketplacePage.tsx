import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { marketplaceApi } from '../lib/marketplaceApi';
import { useAuth } from '../contexts/AuthContext';
import type { MarketItem, ListingType, MarketCategory } from '@ss/shared';
import {
  LISTING_TYPE_LABELS, LISTING_TYPE_COLORS,
  MARKET_CATEGORY_LABELS, MARKET_CATEGORY_EMOJI,
  LISTING_CONDITION_LABELS, STATUS_COLORS,
} from '@ss/shared';

const ALL_CATS = Object.keys(MARKET_CATEGORY_LABELS) as MarketCategory[];
const ALL_TYPES = Object.keys(LISTING_TYPE_LABELS) as ListingType[];

function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function formatPrice(price: number | null, currency: string, type: ListingType) {
  if (type === 'FREE') return <span className="text-emerald-600 font-black text-lg">FREE</span>;
  if (type === 'BUY') return <span className="text-purple-600 font-bold text-sm">Wanted</span>;
  if (type === 'EXCHANGE') return <span className="text-amber-600 font-bold text-sm">Exchange</span>;
  if (!price) return <span className="text-slate-400 text-sm">Price on request</span>;
  return (
    <span className="text-slate-900 font-black text-lg">
      {currency === 'INR' ? '₹' : currency} {price.toLocaleString('en-IN')}
    </span>
  );
}

function ListingCard({ listing }: { listing: MarketItem }) {
  const imgs = listing.images ? listing.images.split(',').map(s => s.trim()).filter(Boolean) : [];
  const cover = imgs[0];
  const isSold = listing.status === 'SOLD';

  return (
    <Link
      to={`/marketplace/${listing.id}`}
      className={`group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col ${isSold ? 'opacity-70' : ''}`}
    >
      {/* Image */}
      <div className="relative h-44 bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
        {cover ? (
          <img src={cover} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl opacity-20">
            {MARKET_CATEGORY_EMOJI[listing.category]}
          </div>
        )}
        {/* Type badge */}
        <div className={`absolute top-2 left-2 text-xs font-bold px-2.5 py-1 rounded-full ${LISTING_TYPE_COLORS[listing.type]}`}>
          {LISTING_TYPE_LABELS[listing.type]}
        </div>
        {/* Status overlay */}
        {listing.status !== 'AVAILABLE' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-sm font-black px-4 py-2 rounded-xl rotate-[-12deg] shadow-lg ${STATUS_COLORS[listing.status]}`}>
              {listing.status}
            </span>
          </div>
        )}
        {/* Image count */}
        {imgs.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
            📷 {imgs.length}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors flex-1">
            {listing.title}
          </h3>
        </div>
        <div className="mt-auto pt-2">
          {formatPrice(listing.price, listing.currency, listing.type)}
        </div>
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          <span className="text-xs text-slate-400">
            {MARKET_CATEGORY_EMOJI[listing.category]} {MARKET_CATEGORY_LABELS[listing.category]}
          </span>
          {listing.condition && (
            <span className="text-xs text-slate-400">· {LISTING_CONDITION_LABELS[listing.condition]}</span>
          )}
        </div>
        <div className="flex items-center justify-between mt-2 text-xs text-slate-400">
          <span>📍 {listing.city}</span>
          <span>{timeAgo(listing.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
      <div className="h-44 bg-slate-100" />
      <div className="p-4 space-y-2">
        <div className="h-4 bg-slate-100 rounded w-3/4" />
        <div className="h-4 bg-slate-100 rounded w-1/2" />
        <div className="h-5 bg-slate-100 rounded w-1/3 mt-3" />
        <div className="h-3 bg-slate-100 rounded w-full" />
      </div>
    </div>
  );
}

export default function MarketplacePage() {
  const { user } = useAuth();
  const [category, setCategory] = useState<MarketCategory | 'ALL'>('ALL');
  const [type, setType] = useState<ListingType | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['marketplace', 'list', category, type, debouncedQ],
    queryFn: () => marketplaceApi.list({
      category: category === 'ALL' ? undefined : category,
      type: type === 'ALL' ? undefined : type,
      q: debouncedQ || undefined,
    }),
  });

  const handleSearch = (v: string) => {
    setSearch(v);
    clearTimeout((window as any)._mktSearchTimer);
    (window as any)._mktSearchTimer = setTimeout(() => setDebouncedQ(v), 300);
  };

  const listings = data?.listings ?? [];

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900">Marketplace</h1>
            <p className="text-slate-500 mt-1 text-sm">Buy, sell, exchange & give away within the Sindhi community</p>
          </div>
          <div className="flex gap-2 shrink-0">
            {user && (
              <>
                <Link to="/marketplace/mine" className="hidden sm:inline-flex items-center gap-1.5 border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-semibold px-3.5 py-2.5 rounded-xl transition-colors">
                  My Ads
                </Link>
                <Link to="/marketplace/post" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors">
                  <span>+</span> Post Ad
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
          <input
            value={search}
            onChange={e => handleSearch(e.target.value)}
            placeholder="Search ads — electronics, furniture, clothing…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Type tabs */}
        <div className="flex gap-2 mb-4">
          {(['ALL', ...ALL_TYPES] as (ListingType | 'ALL')[]).map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`text-xs font-semibold px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap ${
                type === t ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t === 'ALL' ? 'All' : LISTING_TYPE_LABELS[t]}
            </button>
          ))}
        </div>

        {/* Category chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-7 scrollbar-none">
          <button onClick={() => setCategory('ALL')}
            className={`shrink-0 text-xs font-semibold px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap ${
              category === 'ALL' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Categories
          </button>
          {ALL_CATS.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={`shrink-0 text-xs font-semibold px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap ${
                category === c ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {MARKET_CATEGORY_EMOJI[c]} {MARKET_CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🛒</div>
            <p className="text-slate-500 font-medium text-lg mb-1">No listings found</p>
            <p className="text-slate-400 text-sm mb-6">Be the first to post something!</p>
            {user && (
              <Link to="/marketplace/post" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl transition-colors">
                + Post an Ad
              </Link>
            )}
          </div>
        ) : (
          <>
            <p className="text-xs text-slate-400 mb-4">{listings.length} listing{listings.length !== 1 ? 's' : ''}</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {listings.map(l => <ListingCard key={l.id} listing={l} />)}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
