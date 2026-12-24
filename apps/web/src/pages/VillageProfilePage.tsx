import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { villagesApi } from '../lib/villagesApi';
import { Avatar } from '../components/Avatar';
import { Layout } from '../components/Layout';
import { EXAM_LABELS, EXAM_EMOJI } from '@ss/shared';
import type { VillageResident } from '@ss/shared';

function ResidentCard({ r }: { r: VillageResident }) {
  const topAch = r.achievements[0];
  return (
    <Link to={`/profile/${r.id}`} className="card p-4 flex gap-3 hover:shadow-md transition-shadow group">
      <Avatar url={r.avatarUrl} name={`${r.firstName} ${r.lastName}`} size="md" className="shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="font-bold text-slate-900 text-sm group-hover:text-blue-700 transition-colors">{r.firstName} {r.lastName}</div>
        {r.headline && <p className="text-xs text-slate-500 truncate">{r.headline}</p>}
        {r.currentCity && <p className="text-xs text-slate-400">📍 {r.currentCity}</p>}
        {topAch && (
          <div className="mt-1.5 inline-flex items-center gap-1 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5 text-xs text-amber-800 font-semibold">
            {EXAM_EMOJI[topAch.examType]} {topAch.examName || EXAM_LABELS[topAch.examType]}{topAch.rank ? ` · Rank #${topAch.rank}` : ''} · {topAch.year}
          </div>
        )}
      </div>
    </Link>
  );
}

export function VillageProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data: village, isLoading } = useQuery({
    queryKey: ['village', id],
    queryFn: () => villagesApi.getOne(id!),
    enabled: !!id,
  });

  if (isLoading) return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-10 text-center text-slate-400">Loading village…</div>
    </Layout>
  );

  if (!village) return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-10 text-center">
        <p className="text-slate-500">Village not found.</p>
        <Link to="/villages" className="btn-primary mt-4 inline-block px-5 py-2.5">← Back to Rankings</Link>
      </div>
    </Layout>
  );

  const topAchievers = village.residents.filter(r => r.achievements.length > 0);
  const others = village.residents.filter(r => r.achievements.length === 0);

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-5 space-y-5">
        {/* Village Hero */}
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-8 relative">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_80%_30%,white,transparent)]" />
            <Link to="/villages" className="relative text-blue-200 text-sm hover:text-white transition-colors">← Village Rankings</Link>
            <div className="relative mt-3">
              <h1 className="text-3xl font-black text-white">{village.name}</h1>
              <p className="text-blue-100 text-sm mt-1">{village.district}, {village.state}</p>
            </div>
          </div>
          <div className="px-6 py-5 flex flex-wrap gap-6">
            <div className="text-center">
              <div className="text-3xl font-black gradient-brand-text">{village.residentCount}</div>
              <div className="text-xs text-slate-500">Verified Residents</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-amber-600">{topAchievers.length}</div>
              <div className="text-xs text-slate-500">Exam Achievers</div>
            </div>
            {village.population && (
              <div className="text-center">
                <div className="text-3xl font-black text-slate-700">{village.population.toLocaleString()}</div>
                <div className="text-xs text-slate-500">Population</div>
              </div>
            )}
            {village.panchayatRef && (
              <div className="text-center">
                <div className="text-sm font-bold text-slate-700">{village.panchayatRef}</div>
                <div className="text-xs text-slate-500">MyPanchayat Ref</div>
              </div>
            )}
          </div>
          {village.description && (
            <div className="px-6 pb-5 text-sm text-slate-600">{village.description}</div>
          )}
        </div>

        {/* Achievers */}
        {topAchievers.length > 0 && (
          <div>
            <h2 className="font-bold text-slate-900 mb-3 flex items-center gap-2">🏆 Exam Achievers <span className="text-sm font-normal text-slate-500">({topAchievers.length})</span></h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {topAchievers.map(r => <ResidentCard key={r.id} r={r} />)}
            </div>
          </div>
        )}

        {/* Other residents */}
        {others.length > 0 && (
          <div>
            <h2 className="font-bold text-slate-900 mb-3 flex items-center gap-2">👥 Residents <span className="text-sm font-normal text-slate-500">({others.length})</span></h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {others.map(r => <ResidentCard key={r.id} r={r} />)}
            </div>
          </div>
        )}

        {village.residentCount === 0 && (
          <div className="card p-10 text-center">
            <div className="text-4xl mb-3">🌱</div>
            <p className="font-bold text-slate-900">No verified residents yet</p>
            <p className="text-sm text-slate-500 mt-1">Be the first from {village.name} to verify your identity!</p>
            <Link to="/verify" className="btn-primary mt-4 inline-block px-5 py-2.5">Verify My Identity</Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
