import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { institutionsApi } from '../lib/institutionsApi';
import { Layout } from '../components/Layout';
import type { InstitutionItem, InstitutionType } from '@ss/shared';
import { INSTITUTION_LABELS, INSTITUTION_EMOJI } from '@ss/shared';

interface ListResult { institutions: InstitutionItem[]; nextCursor: string | null; }

const TYPES = Object.keys(INSTITUTION_LABELS) as InstitutionType[];

function InstitutionCard({ item }: { item: InstitutionItem }) {
  return (
    <Link to={`/institutions/${item.id}`} className="card p-5 flex gap-4 hover:shadow-md transition-shadow group">
      <div className="shrink-0">
        {item.logoUrl ? (
          <img src={item.logoUrl} alt={item.name} className="w-14 h-14 rounded-2xl object-cover border border-slate-100" />
        ) : (
          <div className="w-14 h-14 rounded-2xl gradient-brand flex items-center justify-center text-2xl">
            {INSTITUTION_EMOJI[item.type]}
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-2 flex-wrap">
          <span className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors leading-tight">{item.name}</span>
          {item.isVerified && <span className="text-xs bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full shrink-0">✓ Verified</span>}
        </div>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          <span className="text-xs bg-blue-100 text-blue-700 font-semibold px-2 py-0.5 rounded-full">{INSTITUTION_EMOJI[item.type]} {INSTITUTION_LABELS[item.type]}</span>
          <span className="text-xs text-slate-500">📍 {item.city}, {item.state}</span>
          {item.foundedYear && <span className="text-xs text-slate-400">Est. {item.foundedYear}</span>}
        </div>
        {item.description && <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">{item.description}</p>}
      </div>
    </Link>
  );
}

export function InstitutionsPage() {
  const [type, setType] = useState<InstitutionType | ''>('');
  const [search, setSearch] = useState('');

  const { data: searchData } = useQuery({
    queryKey: ['inst-search', search],
    queryFn: () => institutionsApi.search(search),
    enabled: search.length >= 2,
  });

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery<ListResult>({
    queryKey: ['institutions', type],
    queryFn: ({ pageParam }) => institutionsApi.list({ type: type || undefined, cursor: (pageParam as string) ?? undefined }),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
  });

  const items = search.length >= 2
    ? (searchData ?? [])
    : (data?.pages.flatMap((p: ListResult) => p.institutions) ?? []);

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-5 space-y-5">
        {/* Header */}
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-8 relative">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_70%_50%,white,transparent)]" />
            <div className="relative">
              <h1 className="text-3xl font-black text-white mb-1">🏛️ Institution Directory</h1>
              <p className="text-blue-100 text-sm">Sindhi-run schools, hostels, colleges, coaching centres & more</p>
            </div>
          </div>
          <div className="px-5 py-4 bg-gradient-to-b from-slate-50 to-white flex flex-wrap gap-3 items-center">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field flex-1 min-w-48 py-2 text-sm"
              placeholder="Search institutions…"
            />
            <select value={type} onChange={e => setType(e.target.value as InstitutionType | '')} className="input-field py-2 text-sm">
              <option value="">All Types</option>
              {TYPES.map(t => <option key={t} value={t}>{INSTITUTION_EMOJI[t]} {INSTITUTION_LABELS[t]}</option>)}
            </select>
            <Link to="/institutions/add" className="btn-primary text-sm py-2 px-4 shrink-0">+ Add Institution</Link>
          </div>
          {/* Type chips */}
          <div className="px-5 pb-4 flex flex-wrap gap-2">
            <button onClick={() => setType('')} className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${type === '' ? 'gradient-brand text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>All</button>
            {TYPES.map(t => (
              <button key={t} onClick={() => setType(t === type ? '' : t)} className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${type === t ? 'gradient-brand text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                {INSTITUTION_EMOJI[t]} {INSTITUTION_LABELS[t]}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        {isLoading && search.length < 2 && (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="card p-5 flex gap-4 animate-pulse">
                <div className="w-14 h-14 rounded-2xl bg-slate-200 shrink-0" />
                <div className="flex-1 space-y-2"><div className="h-4 bg-slate-200 rounded w-40" /><div className="h-3 bg-slate-200 rounded w-24" /></div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && items.length === 0 && (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-3">🏛️</div>
            <p className="font-bold text-slate-900">{search.length >= 2 ? 'No institutions found' : 'No institutions yet'}</p>
            <p className="text-sm text-slate-500 mt-1 mb-4">Know a Sindhi-run institution? Add it to the directory!</p>
            <Link to="/institutions/add" className="btn-primary inline-block px-6 py-2.5">Add Institution</Link>
          </div>
        )}

        <div className="space-y-3">
          {items.map((item: InstitutionItem) => <InstitutionCard key={item.id} item={item} />)}
        </div>

        {hasNextPage && search.length < 2 && (
          <div className="text-center">
            <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage} className="btn-secondary px-6 py-2.5 text-sm">
              {isFetchingNextPage ? 'Loading…' : 'Load more'}
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
