import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { directoryApi } from '../lib/directoryApi';
import { useAuth } from '../contexts/AuthContext';
import type { DirectoryItem, DirectoryCategory } from '@ss/shared';
import { DIR_CATEGORY_LABELS, DIR_CATEGORY_EMOJI, DIR_CATEGORY_COLORS } from '@ss/shared';

const ALL_CATS = Object.keys(DIR_CATEGORY_LABELS) as DirectoryCategory[];

function ListingCard({ listing }: { listing: DirectoryItem }) {
  const initials = listing.name.slice(0, 2).toUpperCase();
  return (
    <Link
      to={`/directory/${listing.id}`}
      className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col"
    >
      {/* Cover / Logo area */}
      <div className="relative h-32 bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
        {listing.coverUrl ? (
          <img src={listing.coverUrl} alt={listing.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl opacity-20">
            {DIR_CATEGORY_EMOJI[listing.category]}
          </div>
        )}
        {/* Logo bubble */}
        <div className="absolute -bottom-5 left-4 w-12 h-12 rounded-xl bg-white shadow-md border border-slate-100 flex items-center justify-center overflow-hidden">
          {listing.logoUrl ? (
            <img src={listing.logoUrl} alt={listing.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-lg font-black text-slate-600">{initials}</span>
          )}
        </div>
        {listing.isVerified && (
          <div className="absolute top-2 right-2 bg-blue-500 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
            ✓ Verified
          </div>
        )}
      </div>

      {/* Content */}
      <div className="pt-7 px-4 pb-4 flex-1 flex flex-col">
        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full mb-2 self-start ${DIR_CATEGORY_COLORS[listing.category]}`}>
          {DIR_CATEGORY_EMOJI[listing.category]} {DIR_CATEGORY_LABELS[listing.category]}
        </span>
        <h3 className="font-bold text-slate-900 text-sm leading-snug group-hover:text-blue-600 transition-colors line-clamp-1">
          {listing.name}
        </h3>
        {listing.description && (
          <p className="text-xs text-slate-500 mt-1 line-clamp-2 flex-1">{listing.description}</p>
        )}
        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
          <span>📍</span>
          <span className="line-clamp-1">{listing.city}{listing.state ? `, ${listing.state}` : ''}</span>
        </div>
        <div className="mt-2 flex gap-3 text-xs">
          {listing.phone && <span className="text-slate-500">📞 {listing.phone}</span>}
          {listing.website && <span className="text-blue-500 truncate">🔗 Website</span>}
        </div>
      </div>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
      <div className="h-32 bg-slate-100" />
      <div className="p-4 space-y-2 pt-7">
        <div className="h-3 bg-slate-100 rounded w-20" />
        <div className="h-4 bg-slate-100 rounded w-3/4" />
        <div className="h-3 bg-slate-100 rounded w-full" />
        <div className="h-3 bg-slate-100 rounded w-1/2" />
      </div>
    </div>
  );
}

export default function DirectoryPage() {
  const { user } = useAuth();
  const [category, setCategory] = useState<DirectoryCategory | 'ALL'>('ALL');
  const [city, setCity] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['directory', 'list', category, city, debouncedQ],
    queryFn: () => directoryApi.list({
      category: category === 'ALL' ? undefined : category,
      city: city || undefined,
      q: debouncedQ || undefined,
    }),
  });

  const { data: cities } = useQuery({ queryKey: ['directory', 'cities'], queryFn: directoryApi.cities });

  const handleSearch = (v: string) => {
    setSearch(v);
    clearTimeout((window as any)._dirSearchTimer);
    (window as any)._dirSearchTimer = setTimeout(() => setDebouncedQ(v), 300);
  };

  const listings = data?.listings ?? [];

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900">Sindhi Yellow Pages</h1>
            <p className="text-slate-500 mt-1 text-sm">Find and support Sindhi-owned businesses & professionals</p>
          </div>
          {user && (
            <Link to="/directory/add" className="shrink-0 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors">
              <span>+</span> Add Listing
            </Link>
          )}
        </div>

        {/* Search + City filter row */}
        <div className="flex gap-3 mb-5 flex-col sm:flex-row">
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            <input
              value={search}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Search businesses, services, professionals…"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">📍</span>
            <select
              value={city}
              onChange={e => setCity(e.target.value)}
              className="pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-blue-400 appearance-none cursor-pointer min-w-[160px]"
            >
              <option value="">All Cities</option>
              {(cities ?? []).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Category chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-7 scrollbar-none">
          <button
            onClick={() => setCategory('ALL')}
            className={`shrink-0 text-xs font-semibold px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap ${
              category === 'ALL' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Categories
          </button>
          {ALL_CATS.map(c => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 text-xs font-semibold px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap ${
                category === c ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {DIR_CATEGORY_EMOJI[c]} {DIR_CATEGORY_LABELS[c]}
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
            <div className="text-6xl mb-4">🗂️</div>
            <p className="text-slate-500 font-medium text-lg mb-1">No listings found</p>
            <p className="text-slate-400 text-sm mb-6">Be the first to list a Sindhi business here!</p>
            {user && (
              <Link to="/directory/add" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl transition-colors">
                + Add a Listing
              </Link>
            )}
          </div>
        ) : (
          <>
            <p className="text-xs text-slate-400 mb-4">{listings.length} listing{listings.length !== 1 ? 's' : ''}{category !== 'ALL' ? ` in ${DIR_CATEGORY_LABELS[category]}` : ''}</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {listings.map(l => <ListingCard key={l.id} listing={l} />)}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
