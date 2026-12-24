import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { newsApi } from '../lib/newsApi';
import { useAuth } from '../contexts/AuthContext';
import { NEWS_CATEGORY_LABELS, NEWS_CATEGORY_COLORS, NEWS_CATEGORY_EMOJI } from '@ss/shared';

export default function NewsDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: article, isLoading } = useQuery({
    queryKey: ['news', id],
    queryFn: () => newsApi.getOne(id!),
    enabled: !!id,
  });

  const removeMut = useMutation({
    mutationFn: () => newsApi.remove(id!),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['news'] }); navigate('/news'); },
  });

  const pinMut = useMutation({
    mutationFn: () => article?.isPinned ? newsApi.unpin(id!) : newsApi.pin(id!),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['news', id] }),
  });

  if (isLoading) return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-4 animate-pulse">
        <div className="h-8 bg-slate-100 rounded w-3/4" />
        <div className="h-4 bg-slate-100 rounded w-1/4" />
        <div className="h-64 bg-slate-100 rounded-2xl" />
        <div className="space-y-2">
          {[...Array(6)].map((_, i) => <div key={i} className="h-4 bg-slate-100 rounded" />)}
        </div>
      </div>
    </Layout>
  );

  if (!article) return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">🔍</div>
        <p className="text-slate-500 font-medium mb-4">Article not found</p>
        <Link to="/news" className="text-blue-600 font-semibold hover:underline">← Back to News</Link>
      </div>
    </Layout>
  );

  const dateStr = new Date(article.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const isOwner = user?.id === article.author.id;
  const isAdmin = user?.isAdmin;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <Link to="/news" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 transition-colors mb-6">
          <span>←</span> Back to News
        </Link>

        {/* Category + Pin badge */}
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${NEWS_CATEGORY_COLORS[article.category]}`}>
            {NEWS_CATEGORY_EMOJI[article.category]} {NEWS_CATEGORY_LABELS[article.category]}
          </span>
          {article.isPinned && (
            <span className="inline-flex items-center gap-1 text-xs font-bold bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full">
              📌 Pinned
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 leading-tight mb-4">
          {article.title}
        </h1>

        {/* Meta row */}
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100">
          <Link to={`/profile/${article.author.id}`} className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden">
              {article.author.avatarUrl
                ? <img src={article.author.avatarUrl} alt={article.author.firstName} className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center font-bold text-slate-600">{article.author.firstName[0]}</div>}
            </div>
            <div>
              <div className="font-semibold text-slate-800 text-sm group-hover:text-blue-600 transition-colors">{article.author.firstName} {article.author.lastName}</div>
              {article.author.headline && <div className="text-xs text-slate-400 line-clamp-1">{article.author.headline}</div>}
            </div>
          </Link>
          <span className="text-slate-300">|</span>
          <span className="text-sm text-slate-500">{dateStr}</span>

          {/* Admin / Owner actions */}
          {(isOwner || isAdmin) && (
            <div className="ml-auto flex items-center gap-2">
              {isAdmin && (
                <button
                  onClick={() => pinMut.mutate()}
                  disabled={pinMut.isPending}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-amber-200 text-amber-700 hover:bg-amber-50 transition-colors"
                >
                  {article.isPinned ? '📌 Unpin' : '📌 Pin'}
                </button>
              )}
              <button
                onClick={() => { if (confirm('Delete this article?')) removeMut.mutate(); }}
                disabled={removeMut.isPending}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
              >
                🗑 Delete
              </button>
            </div>
          )}
        </div>

        {/* Cover image */}
        {article.coverImageUrl && (
          <img
            src={article.coverImageUrl}
            alt={article.title}
            className="w-full h-72 object-cover rounded-2xl mb-8 shadow-sm"
          />
        )}

        {/* Body */}
        <div className="prose prose-slate prose-lg max-w-none">
          {article.body.split('\n').map((para, i) =>
            para.trim() ? <p key={i} className="mb-4 text-slate-700 leading-relaxed">{para}</p> : <br key={i} />
          )}
        </div>

        {/* Footer */}
        <div className="mt-10 pt-6 border-t border-slate-100 flex items-center justify-between gap-4 flex-wrap">
          <Link to="/news" className="text-sm text-blue-600 font-semibold hover:underline">← All articles</Link>
          <span className="text-xs text-slate-400">{dateStr}</span>
        </div>
      </div>
    </Layout>
  );
}
