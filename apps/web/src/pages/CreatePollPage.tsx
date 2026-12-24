import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { pollsApi } from '../lib/pollsApi';
import type { PollCategory } from '@ss/shared';
import { POLL_CATEGORY_LABELS } from '@ss/shared';

const CATEGORIES = Object.entries(POLL_CATEGORY_LABELS) as [PollCategory, string][];

export default function CreatePollPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [question, setQuestion] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<PollCategory>('GENERAL');
  const [isMultiple, setIsMultiple] = useState(false);
  const [endsAt, setEndsAt] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [error, setError] = useState('');

  const createMut = useMutation({
    mutationFn: () => pollsApi.create({
      question, description: description || undefined, category,
      isMultiple, endsAt: endsAt || undefined,
      options: options.filter(o => o.trim()),
    }),
    onSuccess: (poll) => {
      qc.invalidateQueries({ queryKey: ['polls'] });
      navigate(`/polls/${poll.id}`);
    },
    onError: (e: any) => setError(e?.response?.data?.message ?? 'Failed to create poll'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const filled = options.filter(o => o.trim());
    if (!question.trim()) { setError('Question is required'); return; }
    if (filled.length < 2) { setError('At least 2 options required'); return; }
    createMut.mutate();
  };

  const updateOption = (i: number, val: string) => {
    const next = [...options];
    next[i] = val;
    setOptions(next);
  };

  const addOption = () => { if (options.length < 10) setOptions([...options, '']); };
  const removeOption = (i: number) => { if (options.length > 2) setOptions(options.filter((_, idx) => idx !== i)); };

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-8">
        <Link to="/polls" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 transition-colors mb-6">
          ← Back to Polls
        </Link>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8">
          <h1 className="text-2xl font-black text-slate-900 mb-6">Create a Poll</h1>

          {error && (
            <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Question */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Question <span className="text-red-500">*</span></label>
              <textarea
                value={question}
                onChange={e => setQuestion(e.target.value)}
                rows={2}
                placeholder="e.g. Which city has the strongest Sindhi community in India?"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 resize-none"
                maxLength={300}
              />
              <div className="text-right text-xs text-slate-400 mt-1">{question.length}/300</div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description <span className="text-slate-400 font-normal">(optional)</span></label>
              <input
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Add context or background for your poll…"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(([val, label]) => (
                  <button key={val} type="button" onClick={() => setCategory(val)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${
                      category === val ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Options */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Options <span className="text-red-500">*</span>
                <span className="text-slate-400 font-normal ml-1">(2–10)</span>
              </label>
              <div className="space-y-2">
                {options.map((opt, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0">
                      {String.fromCharCode(65 + i)}
                    </div>
                    <input
                      value={opt}
                      onChange={e => updateOption(i, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + i)}`}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      maxLength={200}
                    />
                    {options.length > 2 && (
                      <button type="button" onClick={() => removeOption(i)}
                        className="text-slate-300 hover:text-red-400 transition-colors text-lg leading-none"
                      >×</button>
                    )}
                  </div>
                ))}
              </div>
              {options.length < 10 && (
                <button type="button" onClick={addOption}
                  className="mt-2 text-sm text-blue-600 hover:underline font-medium flex items-center gap-1"
                >
                  <span>+</span> Add option
                </button>
              )}
            </div>

            {/* Multiple choice toggle */}
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <div onClick={() => setIsMultiple(v => !v)}
                className={`relative w-10 h-6 rounded-full transition-colors ${isMultiple ? 'bg-blue-600' : 'bg-slate-200'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${isMultiple ? 'left-5' : 'left-1'}`} />
              </div>
              <div>
                <span className="text-sm font-semibold text-slate-700">Allow multiple choices</span>
                <p className="text-xs text-slate-400">People can select more than one option</p>
              </div>
            </label>

            {/* End date */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">End date <span className="text-slate-400 font-normal">(optional)</span></label>
              <input
                type="datetime-local"
                value={endsAt}
                onChange={e => setEndsAt(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Submit */}
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={createMut.isPending}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-colors"
              >
                {createMut.isPending ? 'Creating…' : 'Create Poll'}
              </button>
              <Link to="/polls" className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-colors">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
