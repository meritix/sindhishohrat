import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { groupsApi } from '../lib/groupsApi';
import { Layout } from '../components/Layout';
import type { GroupItem, GroupType } from '@ss/shared';
import { GROUP_TYPE_LABELS, GROUP_TYPE_EMOJI } from '@ss/shared';
import { useAuth } from '../contexts/AuthContext';

interface ListResult { groups: GroupItem[]; nextCursor: string | null; }

const TYPES = Object.keys(GROUP_TYPE_LABELS) as GroupType[];

function GroupCard({ g }: { g: GroupItem }) {
  return (
    <Link to={`/groups/${g.id}`} className="card overflow-hidden hover:shadow-md transition-shadow group">
      <div className="h-20 relative overflow-hidden">
        {g.coverUrl ? (
          <img src={g.coverUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full gradient-brand flex items-center justify-center text-4xl opacity-80">
            {GROUP_TYPE_EMOJI[g.type]}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <span className="absolute top-2 right-2 text-xs bg-white/90 backdrop-blur text-slate-700 font-semibold px-2 py-0.5 rounded-full">
          {GROUP_TYPE_EMOJI[g.type]} {GROUP_TYPE_LABELS[g.type]}
        </span>
        {g.isPrivate && <span className="absolute top-2 left-2 text-xs bg-slate-900/70 text-white font-semibold px-2 py-0.5 rounded-full">🔒 Private</span>}
      </div>
      <div className="p-4">
        <h3 className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors leading-tight">{g.name}</h3>
        {g.description && <p className="text-xs text-slate-500 mt-1 line-clamp-2">{g.description}</p>}
        <div className="flex gap-3 mt-2.5 text-xs text-slate-400">
          <span>👥 {g.memberCount} members</span>
          <span>💬 {g.postCount} posts</span>
        </div>
        {g.role && <div className="mt-2 text-xs font-bold text-blue-700">{g.role === 'ADMIN' ? '⭐ Admin' : '✓ Joined'}</div>}
      </div>
    </Link>
  );
}

export function GroupsPage() {
  const [type, setType] = useState<GroupType | ''>('');
  const [search, setSearch] = useState('');
  const [showMine, setShowMine] = useState(false);
  const { user } = useAuth();

  const { data: myGroups = [] } = useQuery({ queryKey: ['my-groups'], queryFn: groupsApi.mine, enabled: !!user });
  const { data: searchData } = useQuery({ queryKey: ['group-search', search], queryFn: () => groupsApi.search(search), enabled: search.length >= 2 });

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery<ListResult>({
    queryKey: ['groups', type],
    queryFn: ({ pageParam }) => groupsApi.list(type || undefined, (pageParam as string) ?? undefined),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
  });

  const allGroups = data?.pages.flatMap((p: ListResult) => p.groups) ?? [];
  const displayed = showMine ? myGroups : search.length >= 2 ? (searchData ?? []) : allGroups;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-5 space-y-5">
        {/* Header */}
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-8 relative">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_70%_50%,white,transparent)]" />
            <div className="relative">
              <h1 className="text-3xl font-black text-white mb-1">👥 Community Groups</h1>
              <p className="text-blue-100 text-sm">Join groups by village, exam, city or profession</p>
            </div>
          </div>
          <div className="px-5 py-4 bg-gradient-to-b from-slate-50 to-white flex flex-wrap gap-3 items-center">
            <input value={search} onChange={e => { setSearch(e.target.value); setShowMine(false); }} className="input-field flex-1 min-w-48 py-2 text-sm" placeholder="Search groups…" />
            {user && (
              <button onClick={() => { setShowMine(!showMine); setSearch(''); }} className={`text-sm font-semibold px-4 py-2 rounded-xl transition-all ${showMine ? 'gradient-brand text-white' : 'btn-secondary'}`}>
                My Groups ({myGroups.length})
              </button>
            )}
            <Link to="/groups/create" className="btn-primary text-sm py-2 px-4 shrink-0">+ Create Group</Link>
          </div>
          {!showMine && search.length < 2 && (
            <div className="px-5 pb-4 flex flex-wrap gap-2">
              <button onClick={() => setType('')} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${type === '' ? 'gradient-brand text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>All</button>
              {TYPES.map(t => (
                <button key={t} onClick={() => setType(t === type ? '' : t)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${type === t ? 'gradient-brand text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                  {GROUP_TYPE_EMOJI[t]} {GROUP_TYPE_LABELS[t]}
                </button>
              ))}
            </div>
          )}
        </div>

        {isLoading && !showMine && search.length < 2 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="card overflow-hidden animate-pulse">
                <div className="h-20 bg-slate-200" />
                <div className="p-4 space-y-2"><div className="h-4 bg-slate-200 rounded w-3/4" /><div className="h-3 bg-slate-200 rounded w-1/2" /></div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && displayed.length === 0 && (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-3">👥</div>
            <p className="font-bold text-slate-900">{showMine ? "You haven't joined any groups" : search.length >= 2 ? 'No groups found' : 'No groups yet'}</p>
            <p className="text-sm text-slate-500 mt-1 mb-4">{showMine ? 'Join or create a group to get started.' : 'Start a community group for your village, exam, city or profession!'}</p>
            <Link to="/groups/create" className="btn-primary inline-block px-6 py-2.5">Create a Group</Link>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayed.map((g: GroupItem) => <GroupCard key={g.id} g={g} />)}
        </div>

        {hasNextPage && !showMine && search.length < 2 && (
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
