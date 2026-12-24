import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { villagesApi } from '../lib/villagesApi';
import { Layout } from '../components/Layout';
import type { VillageItem } from '@ss/shared';

const MEDALS = ['🥇', '🥈', '🥉'];

function VillageRow({ item, rank }: { item: VillageItem; rank: number }) {
  return (
    <Link to={`/villages/${item.id}`} className="card p-4 flex items-center gap-4 hover:shadow-md transition-shadow group">
      <div className="w-10 text-center shrink-0">
        {rank <= 3 ? (
          <span className="text-2xl">{MEDALS[rank - 1]}</span>
        ) : (
          <span className="text-lg font-black text-slate-400">#{rank}</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{item.name}</div>
        <div className="text-sm text-slate-500">{item.district}, {item.state}</div>
      </div>
      <div className="text-right shrink-0">
        <div className="text-xl font-black gradient-brand-text">{item.residentCount}</div>
        <div className="text-xs text-slate-400">verified residents</div>
      </div>
      <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden shrink-0">
        <div
          className="h-full gradient-brand rounded-full"
          style={{ width: `${Math.min(100, (item.residentCount / Math.max(1, 50)) * 100)}%` }}
        />
      </div>
    </Link>
  );
}

export function VillageLeaderboardPage() {
  const [state, setState] = useState('');
  const [search, setSearch] = useState('');

  const { data: states = [] } = useQuery({ queryKey: ['village-states'], queryFn: villagesApi.states });
  const { data: villages = [], isLoading } = useQuery({
    queryKey: ['village-leaderboard', state],
    queryFn: () => villagesApi.leaderboard(state || undefined),
  });
  const { data: searchResults } = useQuery({
    queryKey: ['village-search', search],
    queryFn: () => villagesApi.search(search),
    enabled: search.length >= 2,
  });

  const displayed = search.length >= 2 ? (searchResults ?? []) : villages;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-5 space-y-5">
        {/* Header */}
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-8 relative">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_70%_50%,white,transparent)]" />
            <div className="relative">
              <h1 className="text-3xl font-black text-white mb-1">🏘️ Village Rankings</h1>
              <p className="text-blue-100 text-sm">See which Sindhi villages are most active on the platform</p>
            </div>
          </div>
          <div className="px-5 py-4 bg-gradient-to-b from-slate-50 to-white flex flex-wrap gap-3">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field flex-1 min-w-48 py-2 text-sm"
              placeholder="Search village or district…"
            />
            {states.length > 0 && (
              <select value={state} onChange={e => setState(e.target.value)} className="input-field py-2 text-sm">
                <option value="">All States</option>
                {states.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            )}
          </div>
        </div>

        {/* Leaderboard */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="card p-4 flex items-center gap-4 animate-pulse">
                <div className="w-10 h-8 bg-slate-200 rounded" />
                <div className="flex-1 space-y-2"><div className="h-4 bg-slate-200 rounded w-32" /><div className="h-3 bg-slate-200 rounded w-24" /></div>
                <div className="w-12 h-6 bg-slate-200 rounded" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && displayed.length === 0 && (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-3">🏘️</div>
            <p className="font-bold text-slate-900">{search.length >= 2 ? 'No villages found' : 'No villages yet'}</p>
            <p className="text-sm text-slate-500 mt-1">Villages appear here as members verify their village identity.</p>
          </div>
        )}

        <div className="space-y-2">
          {displayed.map((v, i) => (
            <VillageRow key={v.id} item={v} rank={i + 1} />
          ))}
        </div>
      </div>
    </Layout>
  );
}
