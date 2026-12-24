import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { newsApi } from '../lib/newsApi';
import type { NewsCategory } from '@ss/shared';
import { NEWS_CATEGORY_LABELS } from '@ss/shared';

const CATEGORIES = Object.entries(NEWS_CATEGORY_LABELS) as [NewsCategory, string][];

export default function CreateNewsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [category, setCategory] = useState<NewsCategory>('ANNOUNCEMENT');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [error, setError] = useState('');

  const createMut = useMutation({
    mutationFn: () => newsApi.create({ title, body, excerpt: excerpt || undefined, category, coverImageUrl: coverImageUrl || undefined, isPinned }),
    onSuccess: (article) => {
      qc.invalidateQueries({ queryKey: ['news'] });
      navigate(`/news/${article.id}`);
    },
    onError: (e: any) => setError(e?.response?.data?.message ?? 'Failed to publish'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim() || !body.trim()) { setError('Title and body are required'); return; }
    createMut.mutate();
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link to="/news" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 transition-colors mb-6">
          ← Back to News
        </Link>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8">
          <h1 className="text-2xl font-black text-slate-900 mb-6">Write Article</h1>

          {error && (
            <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Title <span className="text-red-500">*</span></label>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Annual Sindhi Sammelan 2027 Announced"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                maxLength={200}
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setCategory(val)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${
                      category === val ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Cover image URL */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Cover Image URL <span className="text-slate-400 font-normal">(optional)</span></label>
              <input
                value={coverImageUrl}
                onChange={e => setCoverImageUrl(e.target.value)}
                placeholder="https://…"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
              {coverImageUrl && (
                <img src={coverImageUrl} alt="Preview" className="mt-2 w-full h-32 object-cover rounded-xl" onError={e => (e.currentTarget.style.display = 'none')} />
              )}
            </div>

            {/* Excerpt */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Excerpt <span className="text-slate-400 font-normal">(optional — auto-generated if blank)</span>
              </label>
              <textarea
                value={excerpt}
                onChange={e => setExcerpt(e.target.value)}
                rows={2}
                placeholder="A short summary shown in the feed…"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 resize-none"
                maxLength={300}
              />
            </div>

            {/* Body */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Body <span className="text-red-500">*</span></label>
              <textarea
                value={body}
                onChange={e => setBody(e.target.value)}
                rows={12}
                placeholder="Write the full article here. Use blank lines to separate paragraphs."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 resize-y"
              />
            </div>

            {/* Pin toggle */}
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <div
                onClick={() => setIsPinned(v => !v)}
                className={`relative w-10 h-6 rounded-full transition-colors ${isPinned ? 'bg-amber-500' : 'bg-slate-200'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${isPinned ? 'left-5' : 'left-1'}`} />
              </div>
              <span className="text-sm font-semibold text-slate-700">📌 Pin this article to the top</span>
            </label>

            {/* Submit */}
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={createMut.isPending}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-colors"
              >
                {createMut.isPending ? 'Publishing…' : 'Publish Article'}
              </button>
              <Link to="/news" className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-colors">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
