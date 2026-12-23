import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { searchApi } from '../lib/searchApi';
import { PostCard } from '../components/PostCard';
import { Layout } from '../components/Layout';
import { Avatar } from '../components/Avatar';
import { SearchIcon } from '../components/Icons';
import type { UserProfile } from '@ss/shared';

type Tab = 'people' | 'posts';

function PersonCard({ person }: { person: UserProfile }) {
  const name = `${person.firstName} ${person.lastName}`;
  return (
    <Link
      to={`/profile/${person.id}`}
      className="card card-hover flex items-center gap-4 p-4 hover:border-blue-300"
    >
      <Avatar url={person.avatarUrl} name={name} size="md" />
      <div className="flex-1 min-w-0">
        <p className="font-bold text-slate-900 text-sm">{name}</p>
        {person.headline && <p className="text-xs text-slate-500 truncate mt-0.5">{person.headline}</p>}
      </div>
      <span className="text-xs text-blue-700 font-semibold shrink-0">View profile →</span>
    </Link>
  );
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [input, setInput] = useState(searchParams.get('q') ?? '');
  const [q, setQ] = useState(searchParams.get('q') ?? '');
  const [tab, setTab] = useState<Tab>((searchParams.get('tab') as Tab) ?? 'people');

  useEffect(() => {
    const params: Record<string, string> = {};
    if (q) params['q'] = q;
    if (tab !== 'people') params['tab'] = tab;
    setSearchParams(params, { replace: true });
  }, [q, tab, setSearchParams]);

  const { data: people = [], isFetching: peopleFetching } = useQuery({
    queryKey: ['search-people', q],
    queryFn: () => searchApi.people(q),
    enabled: q.length >= 2 && tab === 'people',
  });

  const { data: posts = [], isFetching: postsFetching } = useQuery({
    queryKey: ['search-posts', q],
    queryFn: () => searchApi.posts(q),
    enabled: q.length >= 2 && tab === 'posts',
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setQ(input.trim());
  }

  const fetching = tab === 'people' ? peopleFetching : postsFetching;
  const hasQuery = q.length >= 2;

  return (
    <Layout hideSidebars>
      <div className="max-w-2xl mx-auto py-6 px-4 space-y-4">
        {/* Search bar */}
        <form onSubmit={handleSubmit} className="card p-4">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <SearchIcon className="w-4 h-4" />
            </span>
            <input
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              placeholder="Search people and posts…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoFocus
            />
          </div>
        </form>

        {/* Tabs */}
        <div className="card p-1 flex gap-1">
          {(['people', 'posts'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 text-sm font-semibold rounded-xl capitalize transition-all ${
                tab === t ? 'gradient-brand text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {!hasQuery && (
          <div className="card p-16 text-center">
            <SearchIcon className="w-10 h-10 text-slate-200 mx-auto mb-3" />
            <p className="font-bold text-slate-900">Search Sindhishohrat</p>
            <p className="text-sm text-slate-500 mt-1">Type at least 2 characters to search for people or posts</p>
          </div>
        )}

        {hasQuery && fetching && (
          <div className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="card p-4 animate-pulse flex gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-200" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-3 bg-slate-200 rounded w-32" />
                  <div className="h-2 bg-slate-200 rounded w-24" />
                </div>
              </div>
            ))}
          </div>
        )}

        {hasQuery && !fetching && tab === 'people' && (
          <>
            <p className="text-xs text-slate-400 px-1">{people.length} result{people.length !== 1 ? 's' : ''} for "{q}"</p>
            {people.length === 0
              ? <div className="card p-12 text-center"><p className="text-slate-500">No people found for "{q}"</p></div>
              : <div className="space-y-2">{people.map((p) => <PersonCard key={p.id} person={p} />)}</div>
            }
          </>
        )}

        {hasQuery && !fetching && tab === 'posts' && (
          <>
            <p className="text-xs text-slate-400 px-1">{posts.length} result{posts.length !== 1 ? 's' : ''} for "{q}"</p>
            {posts.length === 0
              ? <div className="card p-12 text-center"><p className="text-slate-500">No posts found for "{q}"</p></div>
              : <div className="space-y-3">{posts.map((p) => <PostCard key={p.id} post={p} />)}</div>
            }
          </>
        )}
      </div>
    </Layout>
  );
}
