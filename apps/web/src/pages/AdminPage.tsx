import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { verificationApi } from '../lib/verificationApi';
import { achievementsApi } from '../lib/achievementsApi';
import { institutionsApi } from '../lib/institutionsApi';
import { Avatar } from '../components/Avatar';
import { CheckIcon, XIcon } from '../components/Icons';
import type { AdminVerificationItem, AchievementItem, InstitutionItem } from '@ss/shared';
import { EXAM_LABELS, EXAM_EMOJI, INSTITUTION_LABELS, INSTITUTION_EMOJI } from '@ss/shared';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return `${Math.floor(diff / 60000)}m ago`;
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function AdminPage() {
  const [section, setSection] = useState<'verification' | 'achievements' | 'institutions'>('verification');
  const [tab, setTab] = useState<'queue' | 'all'>('queue');
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [achRejectId, setAchRejectId] = useState<string | null>(null);
  const [achRejectNote, setAchRejectNote] = useState('');
  const qc = useQueryClient();

  const { data: stats } = useQuery({ queryKey: ['admin-stats'], queryFn: verificationApi.adminStats });
  const { data: queue = [], isLoading } = useQuery({
    queryKey: ['admin-queue', tab],
    queryFn: () => verificationApi.adminQueue(tab === 'queue' ? 'PENDING' : 'ALL'),
  });
  const { data: achQueue = [], isLoading: achLoading } = useQuery({
    queryKey: ['admin-ach-queue'],
    queryFn: achievementsApi.adminQueue,
  });

  const achApproveMut = useMutation({
    mutationFn: (id: string) => achievementsApi.adminApprove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-ach-queue'] }),
  });
  const achRejectMut = useMutation({
    mutationFn: ({ id, note }: { id: string; note: string }) => achievementsApi.adminReject(id, note),
    onSuccess: () => { setAchRejectId(null); setAchRejectNote(''); qc.invalidateQueries({ queryKey: ['admin-ach-queue'] }); },
  });

  const { data: instQueue = [], isLoading: instLoading } = useQuery({
    queryKey: ['admin-inst-queue'],
    queryFn: institutionsApi.adminPending,
  });
  const instVerifyMut = useMutation({
    mutationFn: ({ id, v }: { id: string; v: boolean }) => institutionsApi.adminVerify(id, v),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-inst-queue'] }),
  });

  const approveMut = useMutation({
    mutationFn: (id: string) => verificationApi.approve(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-queue'] }); qc.invalidateQueries({ queryKey: ['admin-stats'] }); },
  });

  const rejectMut = useMutation({
    mutationFn: ({ id, note }: { id: string; note: string }) => verificationApi.reject(id, note),
    onSuccess: () => { setRejectId(null); setRejectNote(''); qc.invalidateQueries({ queryKey: ['admin-queue'] }); qc.invalidateQueries({ queryKey: ['admin-stats'] }); },
  });

  return (
    <div className="min-h-screen bg-[#EEF2F8]">
      {/* Admin Header */}
      <header className="bg-slate-900 border-b border-slate-700 px-6 py-3 flex items-center gap-4 sticky top-0 z-40">
        <Link to="/feed" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center">
            <span className="text-white font-black text-base">S</span>
          </div>
        </Link>
        <span className="text-white font-bold">Admin Dashboard</span>
        <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">ADMIN</span>
        <Link to="/feed" className="ml-auto text-slate-400 hover:text-white text-sm">← Back to site</Link>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Users', value: stats?.totalUsers ?? '…', color: 'text-blue-700' },
            { label: 'Pending Verification', value: stats?.pendingVerification ?? '…', color: 'text-amber-600', urgent: (stats?.pendingVerification ?? 0) > 0 },
            { label: 'Verified Users', value: stats?.verifiedUsers ?? '…', color: 'text-emerald-600' },
          ].map(s => (
            <div key={s.label} className={`card p-5 ${s.urgent ? 'border-amber-300 bg-amber-50' : ''}`}>
              <div className={`text-3xl font-black ${s.color}`}>{s.value}</div>
              <div className="text-sm text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Section tabs */}
        <div className="flex gap-2 flex-wrap">
          {([
            { key: 'verification', label: '🏘️ Village Verification', count: stats?.pendingVerification },
            { key: 'achievements', label: '🏆 Achievements', count: achQueue.length },
            { key: 'institutions', label: '🏛️ Institutions', count: instQueue.length },
          ] as const).map(s => (
            <button key={s.key} onClick={() => setSection(s.key)} className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${section === s.key ? 'gradient-brand text-white shadow-lg shadow-blue-200' : 'card text-slate-600 hover:text-slate-900'}`}>
              {s.label}{s.count ? ` (${s.count})` : ''}
            </button>
          ))}
        </div>

        {/* Achievement Queue */}
        {section === 'achievements' && (
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="font-bold text-slate-900">Achievement Verification Queue</h2>
            </div>
            {achLoading && <div className="p-8 text-center text-slate-400">Loading…</div>}
            {!achLoading && achQueue.length === 0 && (
              <div className="p-12 text-center">
                <div className="text-4xl mb-3">🎉</div>
                <p className="font-bold text-slate-900">Queue is clear!</p>
              </div>
            )}
            <div className="divide-y divide-slate-100">
              {achQueue.map((item: AchievementItem) => (
                <div key={item.id} className="px-5 py-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl gradient-brand flex items-center justify-center text-2xl shrink-0">{EXAM_EMOJI[item.examType]}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-slate-900">{item.user.firstName} {item.user.lastName}</div>
                      <div className="text-sm text-blue-700 font-semibold">{item.examName || EXAM_LABELS[item.examType]} · {item.year}{item.rank ? ` · Rank #${item.rank}` : ''}</div>
                      {item.description && <p className="text-sm text-slate-600 mt-1">{item.description}</p>}
                      {item.proofUrl && <a href={item.proofUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-700 hover:underline font-medium mt-1 inline-block">📎 View proof →</a>}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button onClick={() => achApproveMut.mutate(item.id)} disabled={achApproveMut.isPending} className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 rounded-xl disabled:opacity-50">
                        <CheckIcon className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button onClick={() => setAchRejectId(item.id)} className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-2 rounded-xl">
                        <XIcon className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                  {achRejectId === item.id && (
                    <div className="mt-3 bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
                      <textarea value={achRejectNote} onChange={e => setAchRejectNote(e.target.value)} className="w-full input-field min-h-[60px] resize-none" placeholder="Reason for rejection…" />
                      <div className="flex gap-2">
                        <button onClick={() => achRejectMut.mutate({ id: item.id, note: achRejectNote })} disabled={achRejectNote.length < 5 || achRejectMut.isPending} className="bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-xl disabled:opacity-50">Confirm Rejection</button>
                        <button onClick={() => setAchRejectId(null)} className="text-xs text-slate-500 px-3">Cancel</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Institutions Queue */}
        {section === 'institutions' && (
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="font-bold text-slate-900">Institution Review Queue</h2>
            </div>
            {instLoading && <div className="p-8 text-center text-slate-400">Loading…</div>}
            {!instLoading && instQueue.length === 0 && (
              <div className="p-12 text-center"><div className="text-4xl mb-3">🎉</div><p className="font-bold text-slate-900">Queue is clear!</p></div>
            )}
            <div className="divide-y divide-slate-100">
              {instQueue.map((item: InstitutionItem) => (
                <div key={item.id} className="px-5 py-4 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl gradient-brand flex items-center justify-center text-2xl shrink-0 overflow-hidden">
                    {item.logoUrl ? <img src={item.logoUrl} className="w-full h-full object-cover" alt="" /> : INSTITUTION_EMOJI[item.type]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-slate-900">{item.name}</div>
                    <div className="text-sm text-blue-700">{INSTITUTION_EMOJI[item.type]} {INSTITUTION_LABELS[item.type]} · {item.city}, {item.state}</div>
                    {item.description && <p className="text-sm text-slate-600 mt-1 line-clamp-2">{item.description}</p>}
                    <div className="text-xs text-slate-400 mt-1">Added by {item.createdBy.firstName} {item.createdBy.lastName}</div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => instVerifyMut.mutate({ id: item.id, v: true })} disabled={instVerifyMut.isPending} className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 rounded-xl disabled:opacity-50">
                      <CheckIcon className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button onClick={() => instVerifyMut.mutate({ id: item.id, v: false })} disabled={instVerifyMut.isPending} className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-2 rounded-xl disabled:opacity-50">
                      <XIcon className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Verification Queue */}
        {section === 'verification' && <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-900">Village Verification Queue</h2>
            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
              {(['queue', 'all'] as const).map(t => (
                <button key={t} onClick={() => setTab(t)} className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-all ${tab === t ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}>
                  {t === 'queue' ? `Pending (${stats?.pendingVerification ?? 0})` : 'All Users'}
                </button>
              ))}
            </div>
          </div>

          {isLoading && <div className="p-8 text-center text-slate-400">Loading…</div>}

          {!isLoading && queue.length === 0 && (
            <div className="p-12 text-center">
              <div className="text-4xl mb-3">🎉</div>
              <p className="font-bold text-slate-900">Queue is clear!</p>
              <p className="text-sm text-slate-500">No pending verification requests.</p>
            </div>
          )}

          <div className="divide-y divide-slate-100">
            {queue.map((item: AdminVerificationItem) => (
              <div key={item.id} className="px-5 py-4">
                <div className="flex items-start gap-4">
                  <Avatar url={item.avatarUrl} name={`${item.firstName} ${item.lastName}`} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-900">{item.firstName} {item.lastName}</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        item.verificationStatus === 'VERIFIED' ? 'bg-emerald-100 text-emerald-700' :
                        item.verificationStatus === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                        item.verificationStatus === 'REJECTED' ? 'bg-red-100 text-red-700' :
                        'bg-slate-100 text-slate-500'
                      }`}>{item.verificationStatus}</span>
                      <span className="text-xs text-slate-400">{item.email}</span>
                      <span className="text-xs text-slate-400 ml-auto">Updated {timeAgo(item.updatedAt)}</span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-3 text-sm text-slate-600">
                      {item.villageOrigin && <span>📍 Village: <strong>{item.villageOrigin}, {item.districtOrigin}, {item.stateOrigin}</strong></span>}
                      {item.currentCity && <span>🏙️ Lives in: <strong>{item.currentCity}</strong></span>}
                      {item.panchayatName && <span>Panchayat: {item.panchayatName}</span>}
                    </div>
                    {item.verificationDocUrl && (
                      <a href={item.verificationDocUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 mt-2 text-xs text-blue-700 hover:underline font-medium">
                        📎 View uploaded document →
                      </a>
                    )}
                    {item.verificationNote && (
                      <div className="mt-1 text-xs text-red-600">Rejection reason: {item.verificationNote}</div>
                    )}
                  </div>

                  {item.verificationStatus === 'PENDING' && (
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => approveMut.mutate(item.id)}
                        disabled={approveMut.isPending}
                        className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 rounded-xl transition-colors disabled:opacity-50"
                      >
                        <CheckIcon className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => setRejectId(item.id)}
                        className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-2 rounded-xl transition-colors"
                      >
                        <XIcon className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>

                {/* Reject modal inline */}
                {rejectId === item.id && (
                  <div className="mt-3 bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
                    <p className="text-sm font-semibold text-red-800">Reason for rejection (shown to user):</p>
                    <textarea
                      value={rejectNote}
                      onChange={e => setRejectNote(e.target.value)}
                      className="w-full input-field min-h-[60px] resize-none"
                      placeholder="e.g. Village name doesn't match MyPanchayat records. Please upload a document."
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => rejectMut.mutate({ id: item.id, note: rejectNote })}
                        disabled={rejectNote.length < 5 || rejectMut.isPending}
                        className="bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-red-700 disabled:opacity-50"
                      >
                        Confirm Rejection
                      </button>
                      <button onClick={() => setRejectId(null)} className="text-xs text-slate-500 hover:text-slate-800 px-3">Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>}
      </div>
    </div>
  );
}
