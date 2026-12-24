import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '../lib/jobsApi';
import { JOB_TYPE_LABELS, JOB_TYPE_COLORS } from '@ss/shared';

export function MyJobsPage() {
  const qc = useQueryClient();
  const { data: jobs = [], isLoading } = useQuery({ queryKey: ['jobs-mine'], queryFn: jobsApi.mine });

  const removeMut = useMutation({
    mutationFn: (id: string) => jobsApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['jobs-mine'] }),
  });

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-black text-slate-900">My Job Listings</h1>
            <p className="text-sm text-slate-500">{jobs.length} listing{jobs.length !== 1 ? 's' : ''}</p>
          </div>
          <Link to="/jobs/post" className="btn-primary text-sm px-4 py-2">+ Post New Job</Link>
        </div>

        {isLoading ? (
          <div className="card p-10 text-center text-slate-400">Loading…</div>
        ) : jobs.length === 0 ? (
          <div className="card p-10 text-center">
            <div className="text-4xl mb-3">💼</div>
            <p className="font-semibold text-slate-600">No listings yet</p>
            <Link to="/jobs/post" className="btn-primary text-sm mt-4 inline-block px-5 py-2">Post Your First Job</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map(job => (
              <div key={job.id} className="card p-5 flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 flex-wrap">
                    <Link to={`/jobs/${job.id}`} className="font-bold text-slate-900 hover:text-blue-700">{job.title}</Link>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${JOB_TYPE_COLORS[job.type]}`}>{JOB_TYPE_LABELS[job.type]}</span>
                    {!job.isActive && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">Inactive</span>}
                  </div>
                  <div className="text-sm text-slate-600 mt-0.5">{job.company} · {job.location}</div>
                  {job.salary && <div className="text-xs text-slate-400 mt-0.5">💰 {job.salary}</div>}
                </div>
                <button
                  onClick={() => { if (confirm('Remove this job listing?')) removeMut.mutate(job.id); }}
                  disabled={removeMut.isPending}
                  className="text-sm text-red-500 hover:text-red-700 border border-red-100 px-3 py-1.5 rounded-xl hover:bg-red-50 transition-colors shrink-0"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
