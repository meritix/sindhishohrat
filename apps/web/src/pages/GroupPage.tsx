import { useState, FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { groupsApi } from '../lib/groupsApi';
import { Avatar } from '../components/Avatar';
import { Layout } from '../components/Layout';
import { GROUP_TYPE_EMOJI, GROUP_TYPE_LABELS } from '@ss/shared';
import type { GroupPostItem } from '@ss/shared';
import { useAuth } from '../contexts/AuthContext';

interface PostListResult { posts: GroupPostItem[]; nextCursor: string | null; }

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return `${Math.floor(diff / 60000)}m ago`;
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function GroupPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [draft, setDraft] = useState('');
  const [tab, setTab] = useState<'posts' | 'members'>('posts');

  const { data: group, isLoading: groupLoading } = useQuery({
    queryKey: ['group', id],
    queryFn: () => groupsApi.getOne(id!),
    enabled: !!id,
  });

  const { data: postPages, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery<PostListResult>({
    queryKey: ['group-posts', id],
    queryFn: ({ pageParam }) => groupsApi.getPosts(id!, (pageParam as string) ?? undefined),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
    enabled: !!id,
  });

  const posts = postPages?.pages.flatMap((p: PostListResult) => p.posts) ?? [];

  const joinMut = useMutation({
    mutationFn: () => groupsApi.join(id!),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['group', id] }); qc.invalidateQueries({ queryKey: ['my-groups'] }); },
  });

  const leaveMut = useMutation({
    mutationFn: () => groupsApi.leave(id!),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['group', id] }); qc.invalidateQueries({ queryKey: ['my-groups'] }); },
  });

  const postMut = useMutation({
    mutationFn: (content: string) => groupsApi.createPost(id!, content),
    onSuccess: () => { setDraft(''); qc.invalidateQueries({ queryKey: ['group-posts', id] }); qc.invalidateQueries({ queryKey: ['group', id] }); },
  });

  const deletePostMut = useMutation({
    mutationFn: (postId: string) => groupsApi.deletePost(id!, postId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['group-posts', id] }),
  });

  if (groupLoading) return <Layout><div className="max-w-3xl mx-auto px-4 py-10 text-center text-slate-400 animate-pulse">Loading group…</div></Layout>;
  if (!group) return <Layout><div className="max-w-3xl mx-auto px-4 py-10 text-center"><p className="text-slate-500">Group not found.</p><Link to="/groups" className="btn-primary mt-4 inline-block px-5 py-2.5">← Back</Link></div></Layout>;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-5 space-y-4">
        {/* Hero */}
        <div className="card overflow-hidden">
          <div className="h-32 relative">
            {group.coverUrl ? (
              <img src={group.coverUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full gradient-brand flex items-center justify-center text-5xl">
                {GROUP_TYPE_EMOJI[group.type]}
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <Link to="/groups" className="absolute top-3 left-4 text-white/80 text-sm hover:text-white">← Groups</Link>
            {group.isPrivate && <span className="absolute top-3 right-4 text-xs bg-slate-900/70 text-white font-semibold px-2 py-0.5 rounded-full">🔒 Private</span>}
          </div>
          <div className="px-5 py-4">
            <div className="flex items-start gap-3 justify-between flex-wrap">
              <div>
                <h1 className="text-xl font-black text-slate-900">{group.name}</h1>
                <span className="text-xs bg-blue-100 text-blue-700 font-semibold px-2 py-0.5 rounded-full">{GROUP_TYPE_EMOJI[group.type]} {GROUP_TYPE_LABELS[group.type]}</span>
              </div>
              {user && (
                group.isMember ? (
                  <button onClick={() => leaveMut.mutate()} disabled={leaveMut.isPending} className="btn-secondary text-sm py-2 px-4 text-red-600 hover:bg-red-50">Leave</button>
                ) : !group.isPrivate ? (
                  <button onClick={() => joinMut.mutate()} disabled={joinMut.isPending} className="btn-primary text-sm py-2 px-5">Join Group</button>
                ) : null
              )}
            </div>
            {group.description && <p className="text-sm text-slate-600 mt-2">{group.description}</p>}
            <div className="flex gap-4 mt-3 text-xs text-slate-400">
              <span>👥 {group.memberCount} members</span>
              <span>💬 {group.postCount} posts</span>
              <span>Created by {group.createdBy.firstName} {group.createdBy.lastName}</span>
            </div>
          </div>
          {/* Tabs */}
          <div className="flex border-t border-slate-100">
            {(['posts', 'members'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)} className={`flex-1 py-3 text-sm font-semibold transition-colors ${tab === t ? 'text-blue-700 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-800'}`}>
                {t === 'posts' ? `Posts (${group.postCount})` : `Members (${group.memberCount})`}
              </button>
            ))}
          </div>
        </div>

        {/* Posts tab */}
        {tab === 'posts' && (
          <div className="space-y-3">
            {/* Composer */}
            {group.isMember && (
              <form onSubmit={(e: FormEvent) => { e.preventDefault(); if (draft.trim()) postMut.mutate(draft.trim()); }} className="card p-4">
                <div className="flex gap-3">
                  <Avatar url={user?.avatarUrl} name={`${user?.firstName} ${user?.lastName}`} size="sm" className="shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <textarea
                      value={draft}
                      onChange={e => setDraft(e.target.value)}
                      rows={2}
                      className="w-full text-sm text-slate-800 placeholder-slate-400 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
                      placeholder={`Share something with ${group.name}…`}
                    />
                    <div className="flex justify-end mt-2">
                      <button type="submit" disabled={!draft.trim() || postMut.isPending} className="btn-primary text-sm py-1.5 px-4 disabled:opacity-50">Post</button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {posts.length === 0 && !postMut.isPending && (
              <div className="card p-10 text-center">
                <div className="text-4xl mb-2">💬</div>
                <p className="font-bold text-slate-900">No posts yet</p>
                <p className="text-sm text-slate-500">{group.isMember ? 'Be the first to post!' : 'Join to start the conversation.'}</p>
              </div>
            )}

            {posts.map((post: GroupPostItem) => (
              <div key={post.id} className="card p-4">
                <div className="flex gap-3">
                  <Link to={`/profile/${post.author.id}`}>
                    <Avatar url={post.author.avatarUrl} name={`${post.author.firstName} ${post.author.lastName}`} size="sm" className="shrink-0" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 justify-between">
                      <div>
                        <Link to={`/profile/${post.author.id}`} className="text-sm font-bold text-slate-900 hover:text-blue-700">{post.author.firstName} {post.author.lastName}</Link>
                        {post.author.headline && <span className="text-xs text-slate-400 ml-1.5">{post.author.headline}</span>}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400">{timeAgo(post.createdAt)}</span>
                        {user && (user.id === post.author.id || group.members?.find(m => m.userId === user.id)?.role === 'ADMIN') && (
                          <button onClick={() => deletePostMut.mutate(post.id)} className="text-xs text-slate-300 hover:text-red-500 transition-colors">×</button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 mt-1 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                  </div>
                </div>
              </div>
            ))}

            {hasNextPage && (
              <div className="text-center">
                <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage} className="btn-secondary text-sm px-6 py-2">
                  {isFetchingNextPage ? 'Loading…' : 'Load more'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Members tab */}
        {tab === 'members' && (
          <div className="card divide-y divide-slate-100">
            {group.members.map(m => (
              <Link key={m.userId} to={`/profile/${m.user.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors">
                <Avatar url={m.user.avatarUrl} name={`${m.user.firstName} ${m.user.lastName}`} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-slate-900">{m.user.firstName} {m.user.lastName}</div>
                  {m.user.headline && <div className="text-xs text-slate-500 truncate">{m.user.headline}</div>}
                </div>
                {m.role === 'ADMIN' && <span className="text-xs bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded-full">Admin</span>}
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
