import { useState, useRef, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { achievementsApi } from '../lib/achievementsApi';
import { verificationApi } from '../lib/verificationApi';
import { Layout } from '../components/Layout';
import { EXAM_LABELS, EXAM_EMOJI } from '@ss/shared';
import type { ExamType } from '@ss/shared';

const EXAM_TYPES = Object.keys(EXAM_LABELS) as ExamType[];
const CURRENT_YEAR = new Date().getFullYear();

export function SubmitAchievementPage() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    examType: '' as ExamType | '',
    examName: '',
    rank: '',
    year: String(CURRENT_YEAR),
    description: '',
  });
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const { data: verStatus } = useQuery({ queryKey: ['verification-status'], queryFn: verificationApi.getStatus, retry: false });
  const isVerified = verStatus?.status === 'VERIFIED';

  const mut = useMutation({
    mutationFn: () => achievementsApi.submit({
      examType: form.examType || undefined,
      examName: form.examName || undefined,
      rank: form.rank ? +form.rank : undefined,
      year: +form.year,
      description: form.description || undefined,
    }, proofFile ?? undefined),
    onSuccess: () => setSubmitted(true),
  });

  function set(k: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }));
  }

  if (!isVerified) {
    return (
      <Layout>
        <div className="max-w-lg mx-auto px-4 py-10">
          <div className="card p-8 text-center">
            <div className="text-4xl mb-3">🔒</div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Verification required</h2>
            <p className="text-slate-500 text-sm mb-5">You need to verify your village identity before submitting an achievement to the Wall of Fame.</p>
            <button onClick={() => navigate('/verify')} className="btn-primary px-6 py-2.5">Verify My Identity</button>
          </div>
        </div>
      </Layout>
    );
  }

  if (submitted) {
    return (
      <Layout>
        <div className="max-w-lg mx-auto px-4 py-10">
          <div className="card p-8 text-center">
            <div className="text-5xl mb-3">🎉</div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Achievement submitted!</h2>
            <p className="text-slate-500 text-sm mb-6">Our admin team will verify it within 24–48 hours. Once approved, it will appear on the Wall of Fame.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => navigate('/wall-of-fame')} className="btn-primary px-5 py-2.5 text-sm">View Wall of Fame</button>
              <button onClick={() => { setSubmitted(false); setForm({ examType: '', examName: '', rank: '', year: String(CURRENT_YEAR), description: '' }); setProofFile(null); }} className="btn-secondary px-5 py-2.5 text-sm">Submit Another</button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-5">
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-5">
            <h1 className="text-xl font-black text-white">Submit Achievement</h1>
            <p className="text-blue-100 text-sm mt-0.5">Add your exam success to the Sindhi community Wall of Fame</p>
          </div>
          <div className="p-6">
            {mut.isError && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">Submission failed. Please try again.</div>
            )}
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); mut.mutate(); }} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Exam / Exam Type *</label>
                <select required value={form.examType} onChange={set('examType')} className="input-field">
                  <option value="">Select exam…</option>
                  {EXAM_TYPES.map(t => (
                    <option key={t} value={t}>{EXAM_EMOJI[t]} {EXAM_LABELS[t]}</option>
                  ))}
                </select>
              </div>
              {form.examType === 'OTHER' && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Exam name *</label>
                  <input required value={form.examName} onChange={set('examName')} className="input-field" placeholder="e.g. Maharashtra TET" />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Rank <span className="font-normal text-slate-400">(optional)</span></label>
                  <input type="number" min={1} value={form.rank} onChange={set('rank')} className="input-field" placeholder="e.g. 42" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Year *</label>
                  <select required value={form.year} onChange={set('year')} className="input-field">
                    {Array.from({ length: 15 }, (_, i) => CURRENT_YEAR - i).map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">About your achievement <span className="font-normal text-slate-400">(optional)</span></label>
                <textarea
                  value={form.description}
                  onChange={set('description')}
                  rows={3}
                  className="input-field resize-none"
                  placeholder="Share your journey, preparation strategy, or message to aspirants…"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Proof document <span className="font-normal text-slate-400">(recommended — speeds verification)</span>
                </label>
                <div
                  className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
                  onClick={() => fileRef.current?.click()}
                >
                  {proofFile ? (
                    <p className="text-sm text-blue-700 font-medium">📎 {proofFile.name}</p>
                  ) : (
                    <p className="text-sm text-slate-400">Click to upload marksheet, scorecard, or certificate<br /><span className="text-xs">PDF, JPG, PNG · Max 5MB</span></p>
                  )}
                </div>
                <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={e => setProofFile(e.target.files?.[0] ?? null)} />
              </div>
              <div className="pt-2 flex gap-3">
                <button type="submit" disabled={mut.isPending || !form.examType} className="flex-1 gradient-brand text-white font-bold py-3 rounded-xl hover:opacity-90 disabled:opacity-60 shadow-lg shadow-blue-200">
                  {mut.isPending ? 'Submitting…' : 'Submit for Verification'}
                </button>
                <button type="button" onClick={() => navigate('/wall-of-fame')} className="btn-secondary px-5">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
