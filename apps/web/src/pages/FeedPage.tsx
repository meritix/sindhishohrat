import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { postsApi } from '../lib/postsApi';
import { PostCard } from '../components/PostCard';
import { NotificationsBell } from '../components/NotificationsBell';
import type { FeedResponse } from '@ss/shared';

export function FeedPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [draft, setDraft] = useState('');

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery<FeedResponse>({
    queryKey: ['feed'],
    queryFn: ({ pageParam }) => postsApi.getFeed(pageParam as string | undefined),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    initialPageParam: undefined,
  });

  const createMut = useMutation({
    mutationFn: (content: string) => postsApi.create(content),
    onSuccess: () => { setDraft(''); qc.invalidateQueries({ queryKey: ['feed'] }); },
  });

  const posts = data?.pages.flatMap((p) => p.posts) ?? [];

  async function handleLogout() { await logout(); navigate('/login'); }

  function submitPost(e: FormEvent) {
    e.preventDefault();
    if (draft.trim()) createMut.mutate(draft.trim());
  }

  const authorName = user ? `${user.firstName} ${user.lastName}` : '';
  const initials = authorName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-10">
        <Link to="/feed" className="text-lg font-bold text-blue-700 shrink-0">Sindhishohrat</Link>
        <form onSubmit={(e) => { e.preventDefault(); const q = (e.currentTarget.elements.namedItem('q') as HTMLInputElement).value.trim(); if (q) navigate(`/search?q=${encodeURIComponent(q)}`); }} className="flex-1 max-w-md mx-6">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
            <input name="q" className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" placeholder="Search people and posts…" />
          </div>
        </form>
        <div className="flex items-center gap-4 shrink-0">
          <Link to="/connections" className="text-sm text-gray-500 hover:text-gray-800">Connections</Link>
          <Link to="/messages" className="text-sm text-gray-500 hover:text-gray-800">Messages</Link>
          <NotificationsBell />
          <Link to={`/profile/${user?.id}`} className="text-sm text-gray-600 hover:underline">{authorName}</Link>
          <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-gray-800 transition-colors">Sign out</button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto py-6 px-4 space-y-4">
        {/* Create post */}
        <form onSubmit={submitPost} className="bg-white rounded-2xl border border-gray-200 p-4">
          <div className="flex gap-3">
            {user?.avatarUrl
              ? <img src={user.avatarUrl} alt={authorName} className="w-10 h-10 rounded-full object-cover shrink-0" />
              : <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">{initials}</div>
            }
            <textarea
              className="flex-1 resize-none border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[72px]"
              placeholder="Share something with your network…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={3000}
            />
          </div>
          <div className="flex justify-end mt-2">
            <button
              type="submit"
              disabled={!draft.trim() || createMut.isPending}
              className="bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-sm font-semibold px-5 py-1.5 rounded-lg transition-colors"
            >
              {createMut.isPending ? 'Posting…' : 'Post'}
            </button>
          </div>
        </form>

        {/* Feed */}
        {isLoading && <div className="text-center text-gray-400 py-10">Loading feed…</div>}
        {!isLoading && posts.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-gray-400">
            Nothing here yet — connect with people or write the first post!
          </div>
        )}
        {posts.map((post) => <PostCard key={post.id} post={post} />)}

        {hasNextPage && (
          <div className="text-center">
            <button
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="text-blue-700 text-sm hover:underline disabled:opacity-50"
            >
              {isFetchingNextPage ? 'Loading…' : 'Show more'}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
