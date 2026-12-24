import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mentorsApi } from '../lib/mentorsApi';
import { Avatar } from '../components/Avatar';
import { Layout } from '../components/Layout';
import type { MentorRequestItem } from '@ss/shared';
import { useAuth } from '../contexts/AuthContext';

const STATUS_STYLE: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  ACCEPTED: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-red-100 text-red-700',
  ENDED: 'bg-slate-100 text-slate-500',
};

function RequestCard({ req, viewAs }: { req: MentorRequestItem; viewAs: 'mentor' | 'mentee' }) {
  const qc = useQueryClient();
  const other = viewAs === 'mentor' ? req.mentee : req.mentor;

  const mut = useMutation({
    mutationFn: (status: 'ACCEPTED' | 'REJECTED' | 'ENDED') => mentorsApi.updateRequest(req.id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['mentor-incoming'] }); qc.invalidateQueries({ queryKey: ['mentor-outgoing'] }); },
  });

  return (
    <div className="card p-5 space-y-3">
      <div className="flex items-start gap-3">
        <Link to={`/profile/${other.id}`}>
          <Avatar url={other.avatarUrl} name={`${other.firstName} ${other.lastName}`} size="md" />
        </Link>
        <div className="flex-1 min-w-0">
          <Link to={`/profile/${other.id}`} className="font-bold text-slate-900 hover:text-blue-700 text-sm">{other.firstName} {other.lastName}</Link>
          {other.headline && <p className="text-xs text-slate-500 truncate">{other.headline}</p>}
        </div>
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${STATUS_STYLE[req.status] ?? 'bg-slate-100 text-slate-500'}`}>{req.status}</span>
      </div>

      <div className="bg-slate-50 rounded-xl px-4 py-3 text-sm text-slate-700 italic">"{req.message}"</div>

      {/* Mentor actions: accept / reject incoming PENDING */}
      {viewAs === 'mentor' && req.status === 'PENDING' && (
        <div className="flex gap-2">
          <button onClick={() => mut.mutate('ACCEPTED')} disabled={mut.isPending} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold py-2 rounded-xl disabled:opacity-50">Accept</button>
          <button onClick={() => mut.mutate('REJECTED')} disabled={mut.isPending} className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 text-sm font-bold py-2 rounded-xl disabled:opacity-50">Decline</button>
        </div>
      )}

      {/* Either party can end an active mentorship */}
      {req.status === 'ACCEPTED' && (
        <button onClick={() => { if (confirm('End this mentorship?')) mut.mutate('ENDED'); }} disabled={mut.isPending} className="w-full text-xs text-slate-500 hover:text-red-600 py-1.5 transition-colors">
          End mentorship
        </button>
      )}
    </div>
  );
}

export function MyMentorshipsPage() {
  const [tab, setTab] = useState<'incoming' | 'outgoing'>('incoming');
  const { user } = useAuth();

  const { data: incoming = [] } = useQuery({ queryKey: ['mentor-incoming'], queryFn: mentorsApi.incoming });
  const { data: outgoing = [] } = useQuery({ queryKey: ['mentor-outgoing'], queryFn: mentorsApi.outgoing });

  const displayed = tab === 'incoming' ? incoming : outgoing;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-5">
            <h1 className="text-xl font-black text-white">My Mentorships</h1>
          </div>
          <div className="px-5 py-4 flex gap-2 items-center">
            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl flex-1">
              {(['incoming', 'outgoing'] as const).map(t => (
                <button key={t} onClick={() => setTab(t)} className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${tab === t ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}>
                  {t === 'incoming' ? `Requests received (${incoming.length})` : `My requests (${outgoing.length})`}
                </button>
              ))}
            </div>
            <Link to="/mentors/become" className="btn-secondary text-sm py-2 px-4 shrink-0">
              {incoming.length > 0 || outgoing.length > 0 ? 'Edit Profile' : 'Become Mentor'}
            </Link>
          </div>
        </div>

        {displayed.length === 0 && (
          <div className="card p-10 text-center">
            <div className="text-4xl mb-3">🤝</div>
            <p className="font-bold text-slate-900">{tab === 'incoming' ? 'No requests received yet' : 'No requests sent yet'}</p>
            <p className="text-sm text-slate-500 mt-1">
              {tab === 'incoming' ? 'Set up your mentor profile to start receiving requests.' : 'Find a mentor and send them a request!'}
            </p>
            <Link to={tab === 'incoming' ? '/mentors/become' : '/mentors'} className="btn-primary mt-4 inline-block px-5 py-2.5 text-sm">
              {tab === 'incoming' ? 'Become a Mentor' : 'Find Mentors'}
            </Link>
          </div>
        )}

        <div className="space-y-3">
          {displayed.map((r: MentorRequestItem) => (
            <RequestCard key={r.id} req={r} viewAs={tab === 'incoming' ? 'mentor' : 'mentee'} />
          ))}
        </div>
      </div>
    </Layout>
  );
}
