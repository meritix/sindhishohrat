import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { newsApi } from '../lib/newsApi';
import { useAuth } from '../contexts/AuthContext';
import type { NewsItem, NewsCategory } from '@ss/shared';
import { NEWS_CATEGORY_LABELS, NEWS_CATEGORY_COLORS, NEWS_CATEGORY_EMOJI } from '@ss/shared';

const CATEGORIES: { label: string; value: NewsCategory | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: '📢 Announcements', value: 'ANNOUNCEMENT' },
  { label: '📰 News', value: 'NEWS' },
  { label: '🔔 Updates', value: 'UPDATE' },
  { label: '⚠️ Notices', value: 'NOTICE' },
  { label: '🏆 Achievements', value: 'ACHIEVEMENT' },
];

function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function NewsCard({ article, featured = false }: { article: NewsItem; featured?: boolean }) {
  const ago = timeAgo(article.createdAt);
  const badge = (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${NEWS_CATEGORY_COLORS[article.category]}`}>
      {NEWS_CATEGORY_EMOJI[article.category]} {NEWS_CATEGORY_LABELS[article.category]}
    </span>
  );

  if (featured) {
    return (
      <Link to={`/news/${article.id}`} className="group block relative rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
        {article.coverImageUrl ? (
          <img src={article.coverImageUrl} alt={article.title} className="w-full h-72 object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-72 bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center">
            <span className="text-6xl opacity-30">📰</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6">
          {article.isPinned && (
            <span className="inline-flex items-center gap-1 text-xs font-bold bg-amber-400 text-amber-900 px-2 py-0.5 rounded-full mb-2">
              📌 Pinned
            </span>
          )}
          <div className="mb-2">{badge}</div>
          <h2 className="text-xl font-black text-white leading-snug mb-2 group-hover:text-blue-200 transition-colors line-clamp-2">
            {article.title}
          </h2>
          <p className="text-sm text-slate-300 line-clamp-2 mb-3">{article.excerpt}</p>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-white/20 overflow-hidden shrink-0">
              {article.author.avatarUrl
                ? <img src={article.author.avatarUrl} alt={article.author.firstName} className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">{article.author.firstName[0]}</div>}
            </div>
            <span className="text-xs text-slate-300">{article.author.firstName} {article.author.lastName}</span>
            <span className="text-slate-500">·</span>
            <span className="text-xs text-slate-400">{ago}</span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/news/${article.id}`} className="group flex gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200">
      {article.coverImageUrl ? (
        <img src={article.coverImageUrl} alt={article.title} className="w-24 h-20 rounded-lg object-cover shrink-0" />
      ) : (
        <div className="w-24 h-20 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center shrink-0">
          <span className="text-2xl">{NEWS_CATEGORY_EMOJI[article.category]}</span>
        </div>
      )}
      <div className="flex-1 min-w-0">
        {article.isPinned && (
          <span className="text-xs font-bold text-amber-600 mr-2">📌 Pinned</span>
        )}
        <div className="mb-1">{badge}</div>
        <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors mb-1">
          {article.title}
        </h3>
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span>{article.author.firstName} {article.author.lastName}</span>
          <span>·</span>
          <span>{ago}</span>
        </div>
      </div>
    </Link>
  );
}

function SkeletonCard({ featured = false }: { featured?: boolean }) {
  if (featured) return <div className="rounded-2xl bg-slate-100 animate-pulse h-72" />;
  return (
    <div className="flex gap-4 p-4">
      <div className="w-24 h-20 rounded-lg bg-slate-100 animate-pulse shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-slate-100 rounded animate-pulse w-16" />
        <div className="h-4 bg-slate-100 rounded animate-pulse w-full" />
        <div className="h-4 bg-slate-100 rounded animate-pulse w-3/4" />
        <div className="h-3 bg-slate-100 rounded animate-pulse w-24" />
      </div>
    </div>
  );
}

export default function NewsPage() {
  const { user } = useAuth();
  const [category, setCategory] = useState<NewsCategory | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['news', 'list'],
    queryFn: () => newsApi.list(),
  });

  const { data: searchData, isLoading: isSearching } = useQuery({
    queryKey: ['news', 'search', debouncedSearch],
    queryFn: () => newsApi.search(debouncedSearch),
    enabled: debouncedSearch.length > 1,
  });

  const handleSearch = (v: string) => {
    setSearch(v);
    clearTimeout((window as any)._newsSearchTimer);
    (window as any)._newsSearchTimer = setTimeout(() => setDebouncedSearch(v), 300);
  };

  const all: NewsItem[] = debouncedSearch.length > 1
    ? (searchData?.articles ?? [])
    : (data?.articles ?? []);

  const filtered = category === 'ALL' ? all : all.filter(a => a.category === category);
  const pinned = filtered.filter(a => a.isPinned);
  const regular = filtered.filter(a => !a.isPinned);
  const featured = pinned[0] ?? regular[0];
  const rest = featured ? filtered.filter(a => a.id !== featured.id) : [];

  const loading = isLoading || (debouncedSearch.length > 1 && isSearching);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900">News & Announcements</h1>
            <p className="text-slate-500 mt-1 text-sm">Stay updated with the Sindhi community</p>
          </div>
          {user?.isAdmin && (
            <Link to="/news/create" className="shrink-0 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors">
              <span>✏️</span> Write Article
            </Link>
          )}
        </div>

        {/* Search */}
        <div className="relative mb-5">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
          <input
            value={search}
            onChange={e => handleSearch(e.target.value)}
            placeholder="Search news and announcements…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Category chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
          {CATEGORIES.map(c => (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={`shrink-0 text-xs font-semibold px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap ${
                category === c.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">
            <SkeletonCard featured />
            {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-slate-500 font-medium">No articles found</p>
            {user?.isAdmin && (
              <Link to="/news/create" className="mt-4 inline-block text-blue-600 font-semibold text-sm hover:underline">
                Write the first article →
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Featured */}
            {featured && <NewsCard article={featured} featured />}

            {/* Rest as list */}
            {rest.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-50">
                {rest.map(a => <NewsCard key={a.id} article={a} />)}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
