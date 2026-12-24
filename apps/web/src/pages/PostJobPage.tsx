import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '../lib/jobsApi';
import { JOB_TYPE_LABELS, JOB_CATEGORIES } from '@ss/shared';

const TYPES = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'FREELANCE'] as const;

export function PostJobPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [form, setForm] = useState({
    title: '', company: '', description: '', location: '',
    type: 'FULL_TIME', category: '', salary: '', applyUrl: '', isRemote: false,
  });
  const [error, setError] = useState('');

  const mut = useMutation({
    mutationFn: () => jobsApi.create({
      ...form,
      type: form.type,
      category: form.category || undefined,
      salary: form.salary || undefined,
      applyUrl: form.applyUrl || undefined,
    }),
    onSuccess: (job) => { qc.invalidateQueries({ queryKey: ['jobs'] }); navigate(`/jobs/${job.id}`); },
    onError: (e: { response?: { data?: { error?: { message?: string } } } }) =>
      setError(e.response?.data?.error?.message ?? 'Failed to post job'),
  });

  const set = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }));
  const required = form.title && form.company && form.description && form.location;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <Link to="/jobs" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-blue-600 mb-5">← Back to Jobs</Link>
        <div className="card p-6 sm:p-8">
          <h1 className="text-2xl font-black text-slate-900 mb-1">Post a Job</h1>
          <p className="text-sm text-slate-500 mb-6">Share an opportunity with the Sindhi community</p>

          {error && <div className="bg-red-50 text-red-700 text-sm rounded-xl p-3 mb-4">{error}</div>}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Job Title *</label>
              <input className="input-field w-full" placeholder="e.g. Software Engineer, Accountant, Teacher" value={form.title} onChange={e => set('title', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Company / Organisation *</label>
              <input className="input-field w-full" placeholder="Company name" value={form.company} onChange={e => set('company', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Job Type *</label>
                <select className="input-field w-full" value={form.type} onChange={e => set('type', e.target.value)}>
                  {TYPES.map(t => <option key={t} value={t}>{JOB_TYPE_LABELS[t]}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Category</label>
                <select className="input-field w-full" value={form.category} onChange={e => set('category', e.target.value)}>
                  <option value="">Select category</option>
                  {JOB_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Location *</label>
                <input className="input-field w-full" placeholder="e.g. Mumbai, Delhi, Remote" value={form.location} onChange={e => set('location', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Salary / Stipend</label>
                <input className="input-field w-full" placeholder="e.g. ₹8–12 LPA, ₹15,000/month" value={form.salary} onChange={e => set('salary', e.target.value)} />
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 border border-slate-200 rounded-xl">
              <input type="checkbox" id="remote" checked={form.isRemote} onChange={e => set('isRemote', e.target.checked)} className="w-4 h-4 accent-blue-600" />
              <label htmlFor="remote" className="text-sm font-medium text-slate-700 cursor-pointer">Remote work available / hybrid</label>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Apply Link (optional)</label>
              <input className="input-field w-full" placeholder="https://company.com/careers/..." value={form.applyUrl} onChange={e => set('applyUrl', e.target.value)} />
              <p className="text-xs text-slate-400 mt-1">Leave blank if applicants should contact you directly</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Job Description *</label>
              <textarea
                className="input-field w-full h-40 resize-none"
                placeholder="Describe the role, responsibilities, requirements, and what makes this opportunity great…"
                value={form.description}
                onChange={e => set('description', e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => mut.mutate()}
              disabled={mut.isPending || !required}
              className="btn-primary flex-1 py-3 font-black"
            >
              {mut.isPending ? 'Posting…' : 'Post Job →'}
            </button>
            <Link to="/jobs" className="btn-secondary px-6 py-3 font-semibold">Cancel</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
