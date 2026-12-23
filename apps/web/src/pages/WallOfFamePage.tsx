import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { achievementsApi } from '../lib/achievementsApi';
import { Avatar } from '../components/Avatar';
import { Layout } from '../components/Layout';
import type { AchievementItem, ExamType } from '@ss/shared';
import { EXAM_LABELS, EXAM_EMOJI } from '@ss/shared';

interface ListResult { achievements: AchievementItem[]; nextCursor: string | null; }

const EXAM_TYPES = Object.keys(EXAM_LABELS) as ExamType[];
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 10 }, (_, i) => CURRENT_YEAR - i);

function AchievementCard({ item }: { item: AchievementItem }) {
  return (
    <div className="card p-5 flex gap-4 hover:shadow-md transition-shadow">
      <div className="shrink-0 flex flex-col items-center gap-1">
        <div className="w-12 h-12 rounded-2xl gradient-brand flex items-center justify-center text-2xl">
          {EXAM_EMOJI[item.examType]}
        </div>
        {item.rank && (
          <div className="bg-amber-100 text-amber-800 text-xs font-black px-2 py-0.5 rounded-full">
            Rank #{item.rank}
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link to={`/profile/${item.user.id}`} className="font-bold text-slate-900 hover:text-blue-700">
              {item.user.firstName} {item.user.lastName}
            </Link>
            <p className="text-sm font-semibold text-blue-700">{item.examName || EXAM_LABELS[item.examType]} · {item.year}</p>
          </div>
          <span className="text-xs bg-emerald-100 text-emerald-700 font-bold px-2.5 py-1 rounded-full shrink-0">✓ Verified</span>
        </div>
        {item.description && <p className="text-sm text-slate-600 mt-1 line-clamp-2">{item.description}</p>}
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
          {item.user.villageOrigin && <span>🏘️ {item.user.villageOrigin}, {item.user.districtOrigin}</span>}
          {item.user.currentCity && <span>🏙️ {item.user.currentCity}</span>}
        </div>
      </div>
    </div>
  );
}

export function WallOfFamePage() {
  const [examType, setExamType] = useState<ExamType | ''>('');
  const [year, setYear] = useState('');

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery<ListResult>({
    queryKey: ['achievements', examType, year],
    queryFn: ({ pageParam }) => achievementsApi.list({
      examType: examType || undefined,
      year: year ? +year : undefined,
      cursor: (pageParam as string) ?? undefined,
    }),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
  });

  const items = data?.pages.flatMap((p: ListResult) => p.achievements) ?? [];

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-5 space-y-5">
        {/* Header */}
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-8 relative">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_70%_50%,white,transparent)]" />
            <div className="relative">
              <h1 className="text-3xl font-black text-white mb-1">🏆 Wall of Fame</h1>
              <p className="text-blue-100 text-sm">Celebrating Sindhi community achievers across competitive exams</p>
            </div>
          </div>
          <div className="px-6 py-4 bg-gradient-to-b from-slate-50 to-white flex flex-wrap gap-3 items-center justify-between">
            <div className="flex gap-3 flex-wrap">
              <select
                value={examType}
                onChange={e => setExamType(e.target.value as ExamType | '')}
                className="input-field py-2 text-sm"
              >
                <option value="">All Exams</option>
                {EXAM_TYPES.map(t => (
                  <option key={t} value={t}>{EXAM_EMOJI[t]} {EXAM_LABELS[t]}</option>
                ))}
              </select>
              <select
                value={year}
                onChange={e => setYear(e.target.value)}
                className="input-field py-2 text-sm"
              >
                <option value="">All Years</option>
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <Link to="/achievements/submit" className="btn-primary text-sm py-2 px-4">+ Submit Achievement</Link>
          </div>
        </div>

        {/* List */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="card p-5 flex gap-4 animate-pulse">
                <div className="w-12 h-12 rounded-2xl bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-40" />
                  <div className="h-3 bg-slate-200 rounded w-32" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && items.length === 0 && (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-3">🎓</div>
            <p className="font-bold text-slate-900">No achievements yet</p>
            <p className="text-sm text-slate-500 mt-1 mb-4">Be the first to submit your exam achievement!</p>
            <Link to="/achievements/submit" className="btn-primary inline-block px-6 py-2.5">Submit Achievement</Link>
          </div>
        )}

        <div className="space-y-3">
          {items.map(item => <AchievementCard key={item.id} item={item} />)}
        </div>

        {hasNextPage && (
          <div className="text-center">
            <button
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="btn-secondary px-6 py-2.5 text-sm"
            >
              {isFetchingNextPage ? 'Loading…' : 'Load more'}
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
