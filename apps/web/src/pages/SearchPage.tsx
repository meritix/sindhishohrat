import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { searchApi } from '../lib/searchApi';
import { PostCard } from '../components/PostCard';
import { NotificationsBell } from '../components/NotificationsBell';
import type { UserProfile } from '@ss/shared';

function Avatar({ url, name }: { url: string | null; name: string }) {
  const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  if (url) return <img src={url} alt={name} className="w-10 h-10 rounded-full object-cover shrink-0" />;
  return <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">{initials}</div>;
}

function PersonCard({ person }: { person: UserProfile }) {
  const name = `${person.firstName} ${person.lastName}`;
  return (
    <Link to={`/profile/${person.id}`} className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-gray-200 hover:border-blue-200 hover:shadow-sm transition-all">
      <Avatar url={person.avatarUrl} name={name} />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 text-sm">{name}</p>
        {person.headline && <p className="text-xs text-gray-500 truncate">{person.headline}</p>}
      </div>
      <span className="text-xs text-blue-700 font-medium shrink-0">View profile →</span>
    </Link>
  );
}

type Tab = 'people' | 'posts';

export function SearchPage() {
  const { user } = useAuth();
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
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-10">
        <Link to="/feed" className="text-lg font-bold text-blue-700 shrink-0">Sindhishohrat</Link>
        <form onSubmit={handleSubmit} className="flex-1 max-w-md mx-6">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
            <input
              className="w-full border border-gray-300 rounded-xl pl-9 pr-4 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
              placeholder="Search people and posts…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoFocus
            />
          </div>
        </form>
        <div className="flex items-center gap-4 shrink-0">
          <Link to="/connections" className="text-sm text-gray-500 hover:text-gray-800">Connections</Link>
          <Link to="/messages" className="text-sm text-gray-500 hover:text-gray-800">Messages</Link>
          <NotificationsBell />
          <Link to={`/profile/${user?.id}`} className="text-sm text-gray-600 hover:underline">
            {user ? `${user.firstName} ${user.lastName}` : ''}
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto py-6 px-4">
        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl border border-gray-200 p-1 mb-4">
          {(['people', 'posts'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-1.5 text-sm font-medium rounded-lg capitalize transition-colors ${tab === t ? 'bg-blue-700 text-white' : 'text-gray-500 hover:text-gray-800'}`}
            >
              {t}
            </button>
          ))}
        </div>

        {!hasQuery && (
          <div className="text-center py-16 text-gray-400 text-sm">
            Type at least 2 characters to search
          </div>
        )}

        {hasQuery && fetching && (
          <div className="text-center py-10 text-gray-400 text-sm">Searching…</div>
        )}

        {hasQuery && !fetching && tab === 'people' && (
          <>
            {people.length === 0
              ? <p className="text-center py-10 text-gray-400 text-sm">No people found for "{q}"</p>
              : <div className="space-y-3">{people.map((p) => <PersonCard key={p.id} person={p} />)}</div>
            }
          </>
        )}

        {hasQuery && !fetching && tab === 'posts' && (
          <>
            {posts.length === 0
              ? <p className="text-center py-10 text-gray-400 text-sm">No posts found for "{q}"</p>
              : <div className="space-y-4">{posts.map((p) => <PostCard key={p.id} post={p} />)}</div>
            }
          </>
        )}
      </main>
    </div>
  );
}
