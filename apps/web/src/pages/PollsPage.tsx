import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { pollsApi } from '../lib/pollsApi';
import { useAuth } from '../contexts/AuthContext';
import type { PollItem, PollCategory } from '@ss/shared';
import { POLL_CATEGORY_LABELS, POLL_CATEGORY_COLORS, POLL_CATEGORY_EMOJI } from '@ss/shared';

const CATEGORIES: { label: string; value: PollCategory | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: '💬 General', value: 'GENERAL' },
  { label: '📚 Education', value: 'EDUCATION' },
  { label: '🎭 Culture', value: 'CULTURE' },
  { label: '📅 Events', value: 'EVENTS' },
  { label: '🏘️ Village', value: 'VILLAGE' },
  { label: '💼 Economy', value: 'ECONOMY' },
];

function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function PollCard({ poll: initial }: { poll: PollItem }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [poll, setPoll] = useState(initial);
  const [selected, setSelected] = useState<string[]>(initial.userVoteOptionIds);

  const voteMut = useMutation({
    mutationFn: (optionIds: string[]) => pollsApi.vote(poll.id, optionIds),
    onSuccess: (updated) => { setPoll(updated); setSelected(updated.userVoteOptionIds); qc.invalidateQueries({ queryKey: ['polls'] }); },
  });
  const unvoteMut = useMutation({
    mutationFn: () => pollsApi.unvote(poll.id),
    onSuccess: (updated) => { setPoll(updated); setSelected([]); qc.invalidateQueries({ queryKey: ['polls'] }); },
  });

  const handleOptionClick = (optionId: string) => {
    if (!user) return;
    if (poll.isMultiple) {
      const next = selected.includes(optionId) ? selected.filter(id => id !== optionId) : [...selected, optionId];
      setSelected(next);
    } else {
      if (selected[0] === optionId && poll.hasVoted) {
        unvoteMut.mutate();
      } else {
        voteMut.mutate([optionId]);
      }
    }
  };

  const submitMultiple = () => { if (selected.length > 0) voteMut.mutate(selected); };
  const isBusy = voteMut.isPending || unvoteMut.isPending;
  const showResults = poll.hasVoted || !user;

  const isExpired = poll.endsAt ? new Date(poll.endsAt) < new Date() : false;
  const canVote = user && !isExpired;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full ${POLL_CATEGORY_COLORS[poll.category]}`}>
              {POLL_CATEGORY_EMOJI[poll.category]} {POLL_CATEGORY_LABELS[poll.category]}
            </span>
            {poll.isMultiple && (
              <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">Multi-choice</span>
            )}
            {isExpired && (
              <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full">Closed</span>
            )}
          </div>
          <Link to={`/polls/${poll.id}`}>
            <h3 className="font-bold text-slate-900 text-base leading-snug hover:text-blue-600 transition-colors">{poll.question}</h3>
          </Link>
          {poll.description && <p className="text-sm text-slate-500 mt-1 line-clamp-2">{poll.description}</p>}
        </div>
        <div className="text-center shrink-0">
          <div className="text-xl font-black text-blue-600">{poll.totalVotes}</div>
          <div className="text-xs text-slate-400">votes</div>
        </div>
      </div>

      {/* Options */}
      <div className="space-y-2">
        {poll.options.map((opt) => {
          const isSelected = selected.includes(opt.id);
          const isVoted = poll.userVoteOptionIds.includes(opt.id);

          if (showResults) {
            return (
              <button
                key={opt.id}
                onClick={() => canVote && !poll.isMultiple && handleOptionClick(opt.id)}
                disabled={isBusy || !canVote || poll.isMultiple}
                className={`relative w-full text-left rounded-xl overflow-hidden border transition-all ${
                  isVoted ? 'border-blue-400' : 'border-slate-100'
                } ${canVote && !poll.isMultiple ? 'hover:border-blue-300 cursor-pointer' : 'cursor-default'}`}
              >
                <div
                  className={`absolute inset-0 ${isVoted ? 'bg-blue-50' : 'bg-slate-50'} origin-left transition-all duration-700`}
                  style={{ width: `${opt.percent}%` }}
                />
                <div className="relative flex items-center justify-between px-4 py-2.5">
                  <span className={`text-sm font-medium ${isVoted ? 'text-blue-700' : 'text-slate-700'}`}>{opt.text}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    {isVoted && <span className="text-blue-500">✓</span>}
                    <span className={`text-sm font-bold ${isVoted ? 'text-blue-600' : 'text-slate-500'}`}>{opt.percent}%</span>
                  </div>
                </div>
              </button>
            );
          }

          // Before voting: clean button UI
          return (
            <button
              key={opt.id}
              onClick={() => handleOptionClick(opt.id)}
              disabled={isBusy}
              className={`w-full text-left px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                isSelected
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <span className={`inline-flex w-5 h-5 mr-2.5 rounded-${poll.isMultiple ? 'md' : 'full'} border-2 items-center justify-center text-xs transition-colors ${
                isSelected ? 'border-blue-500 bg-blue-500 text-white' : 'border-slate-300'
              }`}>
                {isSelected ? '✓' : ''}
              </span>
              {opt.text}
            </button>
          );
        })}
      </div>

      {/* Multi-choice submit */}
      {poll.isMultiple && canVote && !showResults && (
        <button
          onClick={submitMultiple}
          disabled={selected.length === 0 || isBusy}
          className="mt-3 w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold py-2.5 rounded-xl transition-colors"
        >
          {isBusy ? 'Voting…' : `Submit ${selected.length > 0 ? `(${selected.length} selected)` : ''}`}
        </button>
      )}

      {/* Change vote / unvote */}
      {poll.hasVoted && canVote && (
        <button
          onClick={() => unvoteMut.mutate()}
          disabled={isBusy}
          className="mt-2 text-xs text-slate-400 hover:text-red-500 transition-colors w-full text-center"
        >
          Withdraw my vote
        </button>
      )}

      {!user && (
        <p className="mt-3 text-xs text-slate-400 text-center">
          <Link to="/login" className="text-blue-600 hover:underline font-medium">Sign in</Link> to vote
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-50 text-xs text-slate-400">
        <Link to={`/profile/${poll.author.id}`} className="hover:text-blue-600 transition-colors font-medium text-slate-500">
          {poll.author.firstName} {poll.author.lastName}
        </Link>
        <span>·</span>
        <span>{timeAgo(poll.createdAt)}</span>
        {poll.endsAt && !isExpired && (
          <>
            <span>·</span>
            <span>Ends {new Date(poll.endsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
          </>
        )}
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 animate-pulse">
      <div className="h-4 bg-slate-100 rounded w-16 mb-3" />
      <div className="h-5 bg-slate-100 rounded w-3/4 mb-4" />
      <div className="space-y-2">
        {[...Array(3)].map((_, i) => <div key={i} className="h-10 bg-slate-100 rounded-xl" />)}
      </div>
    </div>
  );
}

export default function PollsPage() {
  const { user } = useAuth();
  const [category, setCategory] = useState<PollCategory | 'ALL'>('ALL');

  const { data, isLoading } = useQuery({
    queryKey: ['polls', 'list', category],
    queryFn: () => pollsApi.list({ category: category === 'ALL' ? undefined : category }),
  });

  const polls = data?.polls ?? [];

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900">Community Polls</h1>
            <p className="text-slate-500 mt-1 text-sm">Your voice shapes the community</p>
          </div>
          {user && (
            <Link to="/polls/create" className="shrink-0 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors">
              <span>+</span> Create Poll
            </Link>
          )}
        </div>

        {/* Category chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
          {CATEGORIES.map(c => (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={`shrink-0 text-xs font-semibold px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap ${
                category === c.value ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Poll list */}
        {isLoading ? (
          <div className="space-y-4">{[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}</div>
        ) : polls.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🗳️</div>
            <p className="text-slate-500 font-medium">No polls yet</p>
            {user && (
              <Link to="/polls/create" className="mt-4 inline-block text-blue-600 font-semibold text-sm hover:underline">
                Create the first poll →
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {polls.map(p => <PollCard key={p.id} poll={p} />)}
          </div>
        )}
      </div>
    </Layout>
  );
}
