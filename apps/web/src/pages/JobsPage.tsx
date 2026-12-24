import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { jobsApi } from '../lib/jobsApi';
import { JOB_TYPE_LABELS, JOB_TYPE_COLORS, JOB_CATEGORIES, type JobType } from '@ss/shared';
import { LeftSidebar } from '../components/LeftSidebar';
import { RightSidebar } from '../components/RightSidebar';

const ALL_TYPES: JobType[] = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'FREELANCE'];

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  if (d < 7) return `${d}d ago`;
  return `${Math.floor(d / 7)}w ago`;
}

export function JobsPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [remote, setRemote] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['jobs', type, category, remote],
    queryFn: () => jobsApi.list({ type: type || undefined, category: category || undefined, remote: remote || undefined }),
  });

  const { data: searchData } = useQuery({
    queryKey: ['jobs-search', search],
    queryFn: () => jobsApi.search(search),
    enabled: search.length > 1,
  });

  const jobs = search.length > 1 ? (searchData ?? []) : (data?.jobs ?? []);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="hidden lg:block"><LeftSidebar /></aside>

        <main className="lg:col-span-2 space-y-4">
          {/* Header */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <div>
                <h1 className="text-xl font-black text-slate-900">💼 Jobs Board</h1>
                <p className="text-sm text-slate-500">Opportunities shared by the Sindhi community</p>
              </div>
              <Link to="/jobs/post" className="btn-primary text-sm px-4 py-2">+ Post a Job</Link>
            </div>
            {/* Search */}
            <input
              className="input-field w-full mb-3"
              placeholder="Search jobs by title, company or location…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              <select className="input-field text-sm py-1.5 flex-1 min-w-32" value={type} onChange={e => setType(e.target.value)}>
                <option value="">All Types</option>
                {ALL_TYPES.map(t => <option key={t} value={t}>{JOB_TYPE_LABELS[t]}</option>)}
              </select>
              <select className="input-field text-sm py-1.5 flex-1 min-w-32" value={category} onChange={e => setCategory(e.target.value)}>
                <option value="">All Categories</option>
                {JOB_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <button onClick={() => setRemote(r => !r)} className={`text-sm font-semibold px-4 py-1.5 rounded-xl border transition-colors ${remote ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300 text-slate-600 hover:border-blue-400'}`}>
                🌐 Remote Only
              </button>
            </div>
          </div>

          {/* Job list */}
          {isLoading ? (
            <div className="card p-10 text-center text-slate-400">Loading jobs…</div>
          ) : jobs.length === 0 ? (
            <div className="card p-10 text-center">
              <div className="text-4xl mb-3">💼</div>
              <p className="font-semibold text-slate-600">No jobs found</p>
              <p className="text-sm text-slate-400 mt-1">Be the first to post an opportunity for the community</p>
              <Link to="/jobs/post" className="btn-primary text-sm mt-4 inline-block px-5 py-2">Post a Job</Link>
            </div>
          ) : (
            jobs.map(job => (
              <Link key={job.id} to={`/jobs/${job.id}`} className="card card-hover p-5 block">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-xl shrink-0">
                    💼
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <h2 className="font-bold text-slate-900 hover:text-blue-700 transition-colors leading-tight">{job.title}</h2>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${JOB_TYPE_COLORS[job.type]}`}>{JOB_TYPE_LABELS[job.type]}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-700 mt-0.5">{job.company}</div>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                      <span>📍 {job.location}{job.isRemote ? ' · Remote OK' : ''}</span>
                      {job.category && <span>🏷️ {job.category}</span>}
                      {job.salary && <span>💰 {job.salary}</span>}
                      <span className="ml-auto text-slate-400">{timeAgo(job.createdAt)}</span>
                    </div>
                    <p className="text-sm text-slate-600 mt-2 line-clamp-2">{job.description}</p>
                    <div className="flex items-center gap-2 mt-3">
                      {job.postedBy.avatarUrl ? (
                        <img src={job.postedBy.avatarUrl} className="w-5 h-5 rounded-full object-cover" alt="" />
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">{job.postedBy.firstName[0]}</div>
                      )}
                      <span className="text-xs text-slate-400">Posted by {job.postedBy.firstName} {job.postedBy.lastName}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))
          )}
        </main>

        {/* Right: stats panel */}
        <aside className="hidden lg:block space-y-4">
          <RightSidebar />
          <div className="card p-4">
            <h3 className="font-bold text-slate-900 mb-3 text-sm">Browse by Category</h3>
            <div className="space-y-1">
              {JOB_CATEGORIES.slice(0, 8).map(c => (
                <button key={c} onClick={() => setCategory(category === c ? '' : c)} className={`block w-full text-left text-sm px-3 py-1.5 rounded-lg transition-colors ${category === c ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
