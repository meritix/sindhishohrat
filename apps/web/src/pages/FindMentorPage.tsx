import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { mentorsApi } from '../lib/mentorsApi';
import { Avatar } from '../components/Avatar';
import { Layout } from '../components/Layout';
import { EXAM_LABELS, EXAM_EMOJI, MENTOR_SUBJECTS } from '@ss/shared';
import type { MentorProfile, ExamType } from '@ss/shared';

interface ListResult { mentors: MentorProfile[]; nextCursor: string | null; }

function MentorCard({ mentor }: { mentor: MentorProfile }) {
  const [showRequest, setShowRequest] = useState(false);
  const [message, setMessage] = useState('');
  const qc = useQueryClient();

  const { data: existing } = useQuery({
    queryKey: ['mentor-status', mentor.user.id],
    queryFn: () => mentorsApi.requestStatus(mentor.user.id),
  });

  const mut = useMutation({
    mutationFn: () => mentorsApi.sendRequest(mentor.user.id, message),
    onSuccess: () => { setShowRequest(false); setMessage(''); qc.invalidateQueries({ queryKey: ['mentor-status', mentor.user.id] }); },
  });

  const topAch = mentor.user.achievements[0];

  return (
    <div className="card p-5 space-y-4">
      <div className="flex gap-4">
        <Link to={`/profile/${mentor.user.id}`}>
          <Avatar url={mentor.user.avatarUrl} name={`${mentor.user.firstName} ${mentor.user.lastName}`} size="lg" className="shrink-0" />
        </Link>
        <div className="flex-1 min-w-0">
          <Link to={`/profile/${mentor.user.id}`} className="font-bold text-slate-900 hover:text-blue-700">{mentor.user.firstName} {mentor.user.lastName}</Link>
          {mentor.user.headline && <p className="text-sm text-slate-500 truncate">{mentor.user.headline}</p>}
          <div className="flex flex-wrap gap-1.5 mt-1 text-xs text-slate-400">
            {mentor.user.currentCity && <span>📍 {mentor.user.currentCity}</span>}
            {mentor.user.villageOrigin && <span>🏘️ {mentor.user.villageOrigin}</span>}
          </div>
        </div>
      </div>

      {/* Top achievement badge */}
      {topAch && (
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
          <span className="text-lg">{EXAM_EMOJI[topAch.examType as ExamType]}</span>
          <span className="text-xs font-bold text-amber-800">
            {topAch.examName || EXAM_LABELS[topAch.examType as ExamType]}{topAch.rank ? ` · Rank #${topAch.rank}` : ''} · {topAch.year}
          </span>
        </div>
      )}

      {/* Subjects */}
      <div className="flex flex-wrap gap-1.5">
        {mentor.subjects.map(s => (
          <span key={s} className="text-xs bg-blue-100 text-blue-700 font-semibold px-2.5 py-1 rounded-full">{s}</span>
        ))}
      </div>

      {mentor.bio && <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">{mentor.bio}</p>}

      {mentor.availability && (
        <p className="text-xs text-slate-500 flex items-center gap-1">🕐 {mentor.availability}</p>
      )}

      {/* CTA */}
      {existing ? (
        <div className={`text-center text-xs font-bold py-2 rounded-xl ${
          existing.status === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-700' :
          existing.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
          'bg-slate-100 text-slate-500'
        }`}>
          {existing.status === 'ACCEPTED' ? '✓ Mentorship active' :
           existing.status === 'PENDING' ? '⏳ Request sent' :
           existing.status === 'REJECTED' ? 'Request declined' : 'Mentorship ended'}
        </div>
      ) : (
        <button onClick={() => setShowRequest(true)} className="w-full gradient-brand text-white text-sm font-bold py-2.5 rounded-xl hover:opacity-90 shadow-sm shadow-blue-200">
          Request Mentorship
        </button>
      )}

      {/* Request form */}
      {showRequest && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-3">
          <p className="text-sm font-semibold text-slate-800">Why do you want {mentor.user.firstName} as your mentor?</p>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            rows={3}
            className="w-full input-field resize-none text-sm"
            placeholder="Tell them about your goals, current preparation, and what guidance you're looking for…"
          />
          <div className="flex gap-2">
            <button onClick={() => mut.mutate()} disabled={message.length < 10 || mut.isPending} className="btn-primary text-sm px-4 py-2 disabled:opacity-50">
              {mut.isPending ? 'Sending…' : 'Send Request'}
            </button>
            <button onClick={() => setShowRequest(false)} className="text-sm text-slate-500 px-3">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function FindMentorPage() {
  const [subject, setSubject] = useState('');

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery<ListResult>({
    queryKey: ['mentors', subject],
    queryFn: ({ pageParam }) => mentorsApi.list(subject || undefined, (pageParam as string) ?? undefined),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
  });

  const mentors = data?.pages.flatMap((p: ListResult) => p.mentors) ?? [];

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-5 space-y-5">
        {/* Header */}
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-8 relative">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_70%_50%,white,transparent)]" />
            <div className="relative">
              <h1 className="text-3xl font-black text-white mb-1">🎓 Find a Mentor</h1>
              <p className="text-blue-100 text-sm">Connect with Sindhi achievers who want to guide the next generation</p>
            </div>
          </div>
          <div className="px-5 py-4 bg-gradient-to-b from-slate-50 to-white flex flex-wrap gap-3 items-center">
            <div className="flex-1 min-w-48 flex flex-wrap gap-2">
              <button onClick={() => setSubject('')} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${subject === '' ? 'gradient-brand text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>All</button>
              {MENTOR_SUBJECTS.slice(0, 8).map(s => (
                <button key={s} onClick={() => setSubject(subject === s ? '' : s)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${subject === s ? 'gradient-brand text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{s}</button>
              ))}
            </div>
            <Link to="/mentors/become" className="btn-primary text-sm py-2 px-4 shrink-0">Become a Mentor</Link>
          </div>
        </div>

        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="card p-5 animate-pulse space-y-3">
                <div className="flex gap-3"><div className="w-14 h-14 rounded-full bg-slate-200" /><div className="flex-1 space-y-2"><div className="h-4 bg-slate-200 rounded w-32" /><div className="h-3 bg-slate-200 rounded w-24" /></div></div>
                <div className="h-8 bg-slate-200 rounded-xl" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && mentors.length === 0 && (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-3">🎓</div>
            <p className="font-bold text-slate-900">No mentors yet</p>
            <p className="text-sm text-slate-500 mt-1 mb-4">Be the first from the community to offer mentorship!</p>
            <Link to="/mentors/become" className="btn-primary inline-block px-6 py-2.5">Become a Mentor</Link>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {mentors.map(m => <MentorCard key={m.id} mentor={m} />)}
        </div>

        {hasNextPage && (
          <div className="text-center">
            <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage} className="btn-secondary px-6 py-2.5 text-sm">
              {isFetchingNextPage ? 'Loading…' : 'Load more'}
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
