import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '../lib/jobsApi';
import { JOB_TYPE_LABELS, JOB_TYPE_COLORS } from '@ss/shared';
import { useAuth } from '../contexts/AuthContext';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: job, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: () => jobsApi.getOne(id!),
    enabled: !!id,
  });

  const removeMut = useMutation({
    mutationFn: () => jobsApi.remove(id!),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['jobs'] }); navigate('/jobs'); },
  });

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>;
  if (!job) return <div className="min-h-screen flex items-center justify-center text-slate-500">Job not found</div>;

  const isOwner = user?.id === job.postedBy.id;
  const isAdmin = (user as { isAdmin?: boolean })?.isAdmin;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-5">
        <Link to="/jobs" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-blue-600 mb-2">← Back to Jobs</Link>

        {/* Main card */}
        <div className="card p-6 sm:p-8">
          <div className="flex items-start gap-5 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-3xl shrink-0">💼</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <h1 className="text-2xl font-black text-slate-900">{job.title}</h1>
                <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${JOB_TYPE_COLORS[job.type]}`}>{JOB_TYPE_LABELS[job.type]}</span>
              </div>
              <div className="text-lg font-bold text-slate-700 mt-1">{job.company}</div>
              <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-500">
                <span>📍 {job.location}{job.isRemote ? ' (Remote OK)' : ''}</span>
                {job.category && <span>🏷️ {job.category}</span>}
                {job.salary && <span>💰 {job.salary}</span>}
                <span>🕐 Posted {timeAgo(job.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Apply CTA */}
          {job.applyUrl ? (
            <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary w-full text-center py-3 font-black text-base mb-6 block">Apply Now →</a>
          ) : (
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 mb-6 text-sm text-blue-700">
              <strong>How to apply:</strong> Contact the poster directly through their profile or the community groups.
            </div>
          )}

          {/* Description */}
          <div className="prose prose-slate max-w-none">
            <h3 className="text-base font-bold text-slate-900 mb-3">Job Description</h3>
            <div className="text-slate-700 leading-relaxed whitespace-pre-wrap">{job.description}</div>
          </div>
        </div>

        {/* Posted by */}
        <div className="card p-5 flex items-center gap-4">
          <Link to={`/profile/${job.postedBy.id}`}>
            {job.postedBy.avatarUrl ? (
              <img src={job.postedBy.avatarUrl} className="w-14 h-14 rounded-full object-cover" alt="" />
            ) : (
              <div className="w-14 h-14 rounded-full gradient-brand flex items-center justify-center text-white font-black text-xl">{job.postedBy.firstName[0]}</div>
            )}
          </Link>
          <div className="flex-1 min-w-0">
            <Link to={`/profile/${job.postedBy.id}`} className="font-bold text-slate-900 hover:text-blue-700">{job.postedBy.firstName} {job.postedBy.lastName}</Link>
            {job.postedBy.headline && <p className="text-sm text-slate-500 truncate">{job.postedBy.headline}</p>}
            <p className="text-xs text-slate-400 mt-0.5">Job Poster</p>
          </div>
          <Link to={`/profile/${job.postedBy.id}`} className="btn-secondary text-sm px-4 py-2 shrink-0">View Profile</Link>
        </div>

        {/* Owner controls */}
        {(isOwner || isAdmin) && (
          <div className="card p-4 border-red-100 bg-red-50 flex items-center justify-between gap-4">
            <p className="text-sm text-red-700 font-medium">You posted this job listing.</p>
            <button
              onClick={() => { if (confirm('Remove this job listing?')) removeMut.mutate(); }}
              disabled={removeMut.isPending}
              className="text-sm font-bold text-red-600 hover:text-red-800 border border-red-200 px-4 py-2 rounded-xl hover:bg-red-100 transition-colors"
            >
              {removeMut.isPending ? 'Removing…' : 'Remove Listing'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
