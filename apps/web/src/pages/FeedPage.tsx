import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery, useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { postsApi } from '../lib/postsApi';
import { verificationApi } from '../lib/verificationApi';
import { PostCard } from '../components/PostCard';
import { Layout } from '../components/Layout';
import { LeftSidebar } from '../components/LeftSidebar';
import { RightSidebar } from '../components/RightSidebar';
import { Avatar } from '../components/Avatar';
import { ImageIcon, VideoIcon, CalendarIcon } from '../components/Icons';
import type { FeedResponse } from '@ss/shared';

export function FeedPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery<FeedResponse>({
    queryKey: ['feed'],
    queryFn: ({ pageParam }) => postsApi.getFeed(pageParam as string | undefined),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    initialPageParam: undefined,
  });

  const createMut = useMutation({
    mutationFn: (content: string) => postsApi.create(content),
    onSuccess: () => { setDraft(''); setFocused(false); qc.invalidateQueries({ queryKey: ['feed'] }); },
  });

  const posts = data?.pages.flatMap((p) => p.posts) ?? [];
  const fullName = user ? `${user.firstName} ${user.lastName}` : '';

  const { data: verStatus } = useQuery({ queryKey: ['verification-status'], queryFn: verificationApi.getStatus, retry: false });
  const isUnverified = !verStatus || verStatus.status === 'UNVERIFIED';
  const isPending = verStatus?.status === 'PENDING';

  function submitPost(e: FormEvent) {
    e.preventDefault();
    if (draft.trim()) createMut.mutate(draft.trim());
  }

  return (
    <Layout>
      <div className="max-w-screen-xl mx-auto px-4 py-5 flex gap-5 items-start">
        <LeftSidebar />

        {/* Main Feed */}
        <main className="flex-1 min-w-0 space-y-3">
          {/* Verification Banner */}
          {isUnverified && (
            <div className="card p-4 border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 flex items-center gap-4">
              <div className="text-2xl shrink-0">🏘️</div>
              <div className="flex-1">
                <p className="font-bold text-amber-900 text-sm">Verify your village identity to unlock full access</p>
                <p className="text-amber-700 text-xs mt-0.5">You can browse but cannot post, comment, or like until verified.</p>
              </div>
              <Link to="/verify" className="btn-primary text-sm px-4 py-2 shrink-0">Verify Now</Link>
            </div>
          )}
          {isPending && (
            <div className="card p-4 border border-blue-200 bg-blue-50 flex items-center gap-3">
              <span className="text-xl">⏳</span>
              <div>
                <p className="font-bold text-blue-900 text-sm">Verification pending — review within 24–48h</p>
                <p className="text-blue-700 text-xs">You'll get full access once an admin approves your village details.</p>
              </div>
            </div>
          )}
          {/* Post Composer */}
          <div className="card p-4">
            <div className="flex gap-3">
              <Avatar url={user?.avatarUrl} name={fullName || 'U'} size="md" className="shrink-0 mt-0.5" />
              <form onSubmit={submitPost} className="flex-1">
                <textarea
                  className={`w-full resize-none rounded-2xl border px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none transition-all duration-200 ${
                    focused
                      ? 'border-blue-500 ring-2 ring-blue-100 min-h-[100px] bg-white'
                      : 'border-slate-200 bg-slate-50 min-h-[46px]'
                  }`}
                  placeholder="Share something with your network…"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onFocus={() => setFocused(true)}
                  maxLength={3000}
                />
                {(focused || draft) && (
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex gap-1">
                      <ComposerAction icon={<ImageIcon className="w-4 h-4" />} label="Photo" />
                      <ComposerAction icon={<VideoIcon className="w-4 h-4" />} label="Video" />
                      <ComposerAction icon={<CalendarIcon className="w-4 h-4" />} label="Event" />
                    </div>
                    <div className="flex items-center gap-2">
                      {draft.length > 0 && (
                        <span className="text-xs text-slate-400">{draft.length}/3000</span>
                      )}
                      <button
                        type="button"
                        onClick={() => { setDraft(''); setFocused(false); }}
                        className="text-sm text-slate-500 hover:text-slate-700 px-3 py-1.5 rounded-full transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={!draft.trim() || createMut.isPending}
                        className="btn-primary"
                      >
                        {createMut.isPending ? 'Posting…' : 'Post'}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
            {!focused && !draft && (
              <div className="flex gap-1 mt-3 ml-13 pl-1">
                <ComposerAction icon={<ImageIcon className="w-4 h-4" />} label="Photo" onClick={() => setFocused(true)} />
                <ComposerAction icon={<VideoIcon className="w-4 h-4" />} label="Video" onClick={() => setFocused(true)} />
                <ComposerAction icon={<CalendarIcon className="w-4 h-4" />} label="Event" onClick={() => setFocused(true)} />
              </div>
            )}
          </div>

          {/* Feed */}
          {isLoading && (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card p-5 animate-pulse">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-200" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-slate-200 rounded w-32" />
                      <div className="h-2 bg-slate-200 rounded w-24" />
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="h-3 bg-slate-200 rounded" />
                    <div className="h-3 bg-slate-200 rounded w-5/6" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && posts.length === 0 && (
            <div className="card p-12 text-center">
              <div className="text-4xl mb-3">👋</div>
              <h3 className="font-bold text-slate-900 mb-1">Your feed is empty</h3>
              <p className="text-sm text-slate-500">Connect with people or write your first post!</p>
            </div>
          )}

          {posts.map((post) => <PostCard key={post.id} post={post} />)}

          {hasNextPage && (
            <div className="text-center py-2">
              <button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="btn-ghost text-blue-700 hover:bg-blue-50"
              >
                {isFetchingNextPage ? 'Loading…' : 'Show more posts'}
              </button>
            </div>
          )}
        </main>

        <RightSidebar />
      </div>
    </Layout>
  );
}

function ComposerAction({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-700 hover:bg-blue-50 px-3 py-2 rounded-lg transition-colors"
    >
      {icon}
      {label}
    </button>
  );
}
