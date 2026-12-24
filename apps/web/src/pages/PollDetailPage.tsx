import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { pollsApi } from '../lib/pollsApi';
import { useAuth } from '../contexts/AuthContext';
import { POLL_CATEGORY_LABELS, POLL_CATEGORY_COLORS, POLL_CATEGORY_EMOJI } from '@ss/shared';

export default function PollDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: initial, isLoading } = useQuery({
    queryKey: ['poll', id],
    queryFn: () => pollsApi.getOne(id!),
    enabled: !!id,
  });

  const [poll, setPoll] = useState(initial);
  const [selected, setSelected] = useState<string[]>(initial?.userVoteOptionIds ?? []);

  // Sync when query first loads
  if (initial && !poll) { setPoll(initial); setSelected(initial.userVoteOptionIds); }

  const voteMut = useMutation({
    mutationFn: (optionIds: string[]) => pollsApi.vote(id!, optionIds),
    onSuccess: (updated) => { setPoll(updated); setSelected(updated.userVoteOptionIds); qc.invalidateQueries({ queryKey: ['polls'] }); },
  });
  const unvoteMut = useMutation({
    mutationFn: () => pollsApi.unvote(id!),
    onSuccess: (updated) => { setPoll(updated); setSelected([]); qc.invalidateQueries({ queryKey: ['polls'] }); },
  });
  const removeMut = useMutation({
    mutationFn: () => pollsApi.remove(id!),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['polls'] }); navigate('/polls'); },
  });

  if (isLoading) return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-10 space-y-4 animate-pulse">
        <div className="h-6 bg-slate-100 rounded w-16" />
        <div className="h-8 bg-slate-100 rounded w-3/4" />
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-12 bg-slate-100 rounded-xl" />)}</div>
      </div>
    </Layout>
  );

  if (!poll) return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">🗳️</div>
        <p className="text-slate-500 mb-4">Poll not found</p>
        <Link to="/polls" className="text-blue-600 hover:underline font-semibold">← Back to Polls</Link>
      </div>
    </Layout>
  );

  const isBusy = voteMut.isPending || unvoteMut.isPending;
  const isExpired = poll.endsAt ? new Date(poll.endsAt) < new Date() : false;
  const canVote = !!user && !isExpired;
  const showResults = poll.hasVoted || !user || isExpired;
  const isOwner = user?.id === poll.author.id;

  const handleOptionClick = (optionId: string) => {
    if (!canVote) return;
    if (poll.isMultiple) {
      setSelected(prev => prev.includes(optionId) ? prev.filter(id => id !== optionId) : [...prev, optionId]);
    } else {
      if (selected[0] === optionId && poll.hasVoted) {
        unvoteMut.mutate();
      } else {
        voteMut.mutate([optionId]);
      }
    }
  };

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-8">
        <Link to="/polls" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 transition-colors mb-6">
          ← Back to Polls
        </Link>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          {/* Category + badges */}
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${POLL_CATEGORY_COLORS[poll.category]}`}>
              {POLL_CATEGORY_EMOJI[poll.category]} {POLL_CATEGORY_LABELS[poll.category]}
            </span>
            {poll.isMultiple && (
              <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">Multi-choice</span>
            )}
            {isExpired && (
              <span className="text-xs font-medium text-red-600 bg-red-50 px-2.5 py-1 rounded-full">Closed</span>
            )}
          </div>

          {/* Question */}
          <h1 className="text-2xl font-black text-slate-900 leading-snug mb-2">{poll.question}</h1>
          {poll.description && <p className="text-slate-500 text-sm mb-5">{poll.description}</p>}

          {/* Stats row */}
          <div className="flex items-center gap-4 mb-6 pb-5 border-b border-slate-100 text-sm text-slate-500">
            <span><strong className="text-slate-800 font-bold">{poll.totalVotes}</strong> votes</span>
            {poll.endsAt && (
              <span>
                {isExpired ? 'Ended' : 'Ends'}{' '}
                <strong className="text-slate-700">{new Date(poll.endsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
              </span>
            )}
            <span>By <Link to={`/profile/${poll.author.id}`} className="font-semibold text-slate-700 hover:text-blue-600">{poll.author.firstName} {poll.author.lastName}</Link></span>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {poll.options.map((opt) => {
              const isVoted = poll.userVoteOptionIds.includes(opt.id);
              const isChosen = selected.includes(opt.id);

              if (showResults) {
                return (
                  <button key={opt.id} onClick={() => canVote && !poll.isMultiple && handleOptionClick(opt.id)}
                    disabled={isBusy || !canVote || poll.isMultiple}
                    className={`relative w-full text-left rounded-xl overflow-hidden border-2 transition-all ${
                      isVoted ? 'border-blue-400' : 'border-slate-100'
                    } ${canVote && !poll.isMultiple ? 'hover:border-blue-300 cursor-pointer' : 'cursor-default'}`}
                  >
                    <div className={`absolute inset-0 ${isVoted ? 'bg-blue-50' : 'bg-slate-50'} origin-left transition-all duration-700`}
                      style={{ width: `${opt.percent}%` }} />
                    <div className="relative flex items-center justify-between px-4 py-3">
                      <span className={`font-medium ${isVoted ? 'text-blue-700' : 'text-slate-700'}`}>{opt.text}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        {isVoted && <span className="text-blue-500 font-bold">✓</span>}
                        <span className={`font-bold text-sm ${isVoted ? 'text-blue-600' : 'text-slate-500'}`}>{opt.percent}%</span>
                        <span className="text-xs text-slate-400">({opt.voteCount})</span>
                      </div>
                    </div>
                  </button>
                );
              }

              return (
                <button key={opt.id} onClick={() => handleOptionClick(opt.id)} disabled={isBusy}
                  className={`w-full text-left px-4 py-3 rounded-xl border-2 font-medium transition-all flex items-center gap-3 ${
                    isChosen ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className={`inline-flex w-6 h-6 rounded-${poll.isMultiple ? 'md' : 'full'} border-2 items-center justify-center text-xs flex-shrink-0 transition-colors ${
                    isChosen ? 'border-blue-500 bg-blue-500 text-white' : 'border-slate-300'
                  }`}>
                    {isChosen ? '✓' : ''}
                  </span>
                  {opt.text}
                </button>
              );
            })}
          </div>

          {/* Multi submit */}
          {poll.isMultiple && canVote && !showResults && (
            <button onClick={() => voteMut.mutate(selected)} disabled={selected.length === 0 || isBusy}
              className="mt-4 w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors"
            >
              {isBusy ? 'Voting…' : `Submit Vote${selected.length > 1 ? 's' : ''} (${selected.length} selected)`}
            </button>
          )}

          {/* Unvote */}
          {poll.hasVoted && canVote && (
            <button onClick={() => unvoteMut.mutate()} disabled={isBusy}
              className="mt-3 w-full text-sm text-slate-400 hover:text-red-500 transition-colors py-1"
            >
              Withdraw my vote
            </button>
          )}

          {!user && (
            <div className="mt-4 text-center text-sm text-slate-500">
              <Link to="/login" className="text-blue-600 hover:underline font-semibold">Sign in</Link> to vote and see full results
            </div>
          )}

          {/* Admin / owner delete */}
          {(isOwner || user?.isAdmin) && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              <button
                onClick={() => { if (confirm('Delete this poll?')) removeMut.mutate(); }}
                disabled={removeMut.isPending}
                className="text-xs font-semibold text-red-500 hover:text-red-700 transition-colors"
              >
                🗑 Delete Poll
              </button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
