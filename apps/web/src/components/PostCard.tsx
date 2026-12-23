import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient, InfiniteData } from '@tanstack/react-query';
import { postsApi } from '../lib/postsApi';
import { useAuth } from '../contexts/AuthContext';
import { Avatar } from './Avatar';
import { ThumbUpIcon, CommentIcon, ShareIcon, XIcon } from './Icons';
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
    <div className="card card-hover overflow-hidden">
      {/* Author row */}
      <div className="p-5 pb-3">
        <div className="flex items-start gap-3">
          <Link to={`/profile/${post.author.id}`}>
            <Avatar url={post.author.avatarUrl} name={authorName} size="md" />
          </Link>
          <div className="flex-1 min-w-0">
            <Link to={`/profile/${post.author.id}`} className="font-bold text-slate-900 text-sm hover:text-blue-700 hover:underline">{authorName}</Link>
            {post.author.headline && <p className="text-xs text-slate-500 truncate">{post.author.headline}</p>}
            <p className="text-xs text-slate-400 mt-0.5">{timeAgo(post.createdAt)}</p>
          </div>
          {isOwn && (
            <button
              onClick={() => delPostMut.mutate()}
              disabled={delPostMut.isPending}
              className="text-slate-300 hover:text-red-400 transition-colors p-1 rounded-full hover:bg-red-50"
              title="Delete post"
            >
              <XIcon className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Content */}
        <p className="mt-3 text-sm text-slate-800 whitespace-pre-line leading-relaxed">{post.content}</p>
      </div>

      {/* Stats row */}
      {(likesCount > 0 || post.commentsCount > 0) && (
        <div className="px-5 py-2 flex items-center justify-between text-xs text-slate-400 border-b border-slate-100">
          {likesCount > 0 && (
            <span className="flex items-center gap-1">
              <span className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center">
                <ThumbUpIcon className="w-2.5 h-2.5 text-white" />
              </span>
              {likesCount}
            </span>
          )}
          {post.commentsCount > 0 && (
            <button
              onClick={() => setShowComments((v) => !v)}
              className="ml-auto hover:underline hover:text-blue-700"
            >
              {post.commentsCount} comment{post.commentsCount !== 1 ? 's' : ''}
            </button>
          )}
        </div>
      )}

      {/* Action bar */}
      <div className="px-2 py-1 flex items-center gap-1">
        <ActionBtn
          active={liked}
          icon={<ThumbUpIcon />}
          label={liked ? 'Liked' : 'Like'}
          onClick={() => likeMut.mutate()}
          disabled={likeMut.isPending}
          activeClass="text-blue-700 bg-blue-50"
        />
        <ActionBtn
          icon={<CommentIcon />}
          label="Comment"
          onClick={() => setShowComments((v) => !v)}
        />
        <ActionBtn
          icon={<ShareIcon />}
          label="Share"
          onClick={() => {}}
        />
      </div>

      {/* Comments section */}
      {showComments && (
        <div className="px-5 pb-4 pt-2 border-t border-slate-100 space-y-3">
          {(comments as CommentItem[]).map((c) => (
            <CommentRow key={c.id} comment={c} meId={me?.id} onDelete={() => delCommentMut.mutate(c.id)} />
          ))}
          <form onSubmit={submitComment} className="flex gap-2 items-center mt-2">
            <Avatar url={me?.avatarUrl} name={me ? `${me.firstName} ${me.lastName}` : 'U'} size="sm" />
            <input
              className="flex-1 input-field !rounded-full py-2"
              placeholder="Add a comment…"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button
              type="submit"
              disabled={!commentText.trim() || commentMut.isPending}
              className="btn-primary py-2"
            >
              Post
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function ActionBtn({ icon, label, onClick, active, disabled, activeClass = '' }: {
  icon: React.ReactNode; label: string; onClick: () => void;
  active?: boolean; disabled?: boolean; activeClass?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-xl transition-colors ${
        active ? activeClass : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function CommentRow({ comment, meId, onDelete }: { comment: CommentItem; meId?: string; onDelete: () => void }) {
  const name = `${comment.author.firstName} ${comment.author.lastName}`;
  return (
    <div className="flex gap-2.5 items-start">
      <Link to={`/profile/${comment.author.id}`}>
        <Avatar url={comment.author.avatarUrl} name={name} size="sm" />
      </Link>
      <div className="flex-1 bg-slate-50 rounded-2xl px-3.5 py-2.5">
        <Link to={`/profile/${comment.author.id}`} className="text-xs font-bold text-slate-800 hover:underline">{name}</Link>
        <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">{comment.content}</p>
      </div>
      {meId === comment.author.id && (
        <button onClick={onDelete} className="text-slate-300 hover:text-red-400 transition-colors p-1" title="Delete">
          <XIcon className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
