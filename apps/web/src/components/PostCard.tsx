import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient, InfiniteData } from '@tanstack/react-query';
import { postsApi } from '../lib/postsApi';
import { useAuth } from '../contexts/AuthContext';
import type { PostItem, CommentItem, FeedResponse } from '@ss/shared';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

function Avatar({ url, name, size = 10 }: { url: string | null; name: string; size?: number }) {
  const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  if (url) return <img src={url} alt={name} className={`w-${size} h-${size} rounded-full object-cover shrink-0`} />;
  return <div className={`w-${size} h-${size} rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0`}>{initials}</div>;
}

function updateFeedPost(qc: ReturnType<typeof useQueryClient>, postId: string, updater: (p: PostItem) => PostItem) {
  qc.setQueryData<InfiniteData<FeedResponse>>(['feed'], (old) => {
    if (!old) return old;
    return { ...old, pages: old.pages.map((page) => ({ ...page, posts: page.posts.map((p) => p.id === postId ? updater(p) : p) })) };
  });
}

export function PostCard({ post }: { post: PostItem }) {
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [liked, setLiked] = useState(post.likedByMe);
  const [likesCount, setLikesCount] = useState(post.likesCount);

  const { data: comments = [] } = useQuery({
    queryKey: ['comments', post.id],
    queryFn: () => postsApi.getComments(post.id),
    enabled: showComments,
  });

  const likeMut = useMutation({
    mutationFn: () => postsApi.toggleLike(post.id),
    onMutate: () => {
      // optimistic update
      const next = !liked;
      setLiked(next);
      setLikesCount((c) => c + (next ? 1 : -1));
    },
    onSuccess: (data) => {
      setLiked(data.liked);
      setLikesCount(data.likesCount);
      updateFeedPost(qc, post.id, (p) => ({ ...p, likedByMe: data.liked, likesCount: data.likesCount }));
    },
    onError: () => { setLiked(post.likedByMe); setLikesCount(post.likesCount); },
  });

  const commentMut = useMutation({
    mutationFn: (content: string) => postsApi.addComment(post.id, content),
    onSuccess: () => {
      setCommentText('');
      qc.invalidateQueries({ queryKey: ['comments', post.id] });
      updateFeedPost(qc, post.id, (p) => ({ ...p, commentsCount: p.commentsCount + 1 }));
    },
  });

  const delCommentMut = useMutation({
    mutationFn: (commentId: string) => postsApi.deleteComment(post.id, commentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['comments', post.id] });
      updateFeedPost(qc, post.id, (p) => ({ ...p, commentsCount: Math.max(0, p.commentsCount - 1) }));
    },
  });

  const delPostMut = useMutation({
    mutationFn: () => postsApi.deletePost(post.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['feed'] }),
  });

  const isOwn = me?.id === post.author.id;
  const authorName = `${post.author.firstName} ${post.author.lastName}`;

  function submitComment(e: FormEvent) {
    e.preventDefault();
    if (commentText.trim()) commentMut.mutate(commentText.trim());
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      {/* Author row */}
      <div className="flex items-start gap-3">
        <Link to={`/profile/${post.author.id}`}>
          <Avatar url={post.author.avatarUrl} name={authorName} size={10} />
        </Link>
        <div className="flex-1 min-w-0">
          <Link to={`/profile/${post.author.id}`} className="font-semibold text-gray-900 text-sm hover:underline">{authorName}</Link>
          {post.author.headline && <p className="text-xs text-gray-500 truncate">{post.author.headline}</p>}
          <p className="text-xs text-gray-400">{timeAgo(post.createdAt)}</p>
        </div>
        {isOwn && (
          <button onClick={() => delPostMut.mutate()} className="text-gray-300 hover:text-red-400 text-lg leading-none transition-colors" title="Delete post">×</button>
        )}
      </div>

      {/* Content */}
      <p className="mt-3 text-sm text-gray-800 whitespace-pre-line leading-relaxed">{post.content}</p>

      {/* Actions */}
      <div className="mt-3 flex items-center gap-4 pt-3 border-t border-gray-100">
        <button
          onClick={() => likeMut.mutate()}
          disabled={likeMut.isPending}
          className={`flex items-center gap-1.5 text-sm transition-colors ${liked ? 'text-blue-700 font-semibold' : 'text-gray-500 hover:text-blue-700'}`}
        >
          <span>{liked ? '👍' : '👍'}</span>
          <span>{likesCount > 0 ? likesCount : ''} Like{likesCount !== 1 ? 's' : ''}</span>
        </button>
        <button
          onClick={() => setShowComments((v) => !v)}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-700 transition-colors"
        >
          <span>💬</span>
          <span>{post.commentsCount > 0 ? post.commentsCount : ''} Comment{post.commentsCount !== 1 ? 's' : ''}</span>
        </button>
      </div>

      {/* Comments section */}
      {showComments && (
        <div className="mt-3 space-y-3">
          {comments.map((c: CommentItem) => (
            <CommentRow key={c.id} comment={c} meId={me?.id} onDelete={() => delCommentMut.mutate(c.id)} />
          ))}
          <form onSubmit={submitComment} className="flex gap-2 items-center mt-2">
            <input
              className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Write a comment…"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button type="submit" disabled={!commentText.trim() || commentMut.isPending} className="bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors">
              Post
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function CommentRow({ comment, meId, onDelete }: { comment: CommentItem; meId?: string; onDelete: () => void }) {
  const name = `${comment.author.firstName} ${comment.author.lastName}`;
  return (
    <div className="flex gap-2 items-start">
      <Link to={`/profile/${comment.author.id}`}>
        <Avatar url={comment.author.avatarUrl} name={name} size={7} />
      </Link>
      <div className="flex-1 bg-gray-50 rounded-xl px-3 py-2">
        <Link to={`/profile/${comment.author.id}`} className="text-xs font-semibold text-gray-800 hover:underline">{name}</Link>
        <p className="text-xs text-gray-700 mt-0.5">{comment.content}</p>
      </div>
      {meId === comment.author.id && (
        <button onClick={onDelete} className="text-gray-300 hover:text-red-400 text-base leading-none mt-1 transition-colors" title="Delete">×</button>
      )}
    </div>
  );
}
