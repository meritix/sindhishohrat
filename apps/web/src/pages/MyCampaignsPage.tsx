import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { donationsApi } from '../lib/donationsApi';
import { Layout } from '../components/Layout';
import type { CampaignItem } from '@ss/shared';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  return `${d}d ago`;
}

export function MyCampaignsPage() {
  const { data: campaigns = [], isLoading } = useQuery({ queryKey: ['my-campaigns'], queryFn: donationsApi.mine });

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-black text-white">My Campaigns</h1>
              <p className="text-blue-100 text-sm mt-0.5">{campaigns.length} campaign{campaigns.length !== 1 ? 's' : ''}</p>
            </div>
            <Link to="/campaigns/create" className="bg-white text-blue-700 font-bold text-sm px-4 py-2 rounded-xl hover:bg-blue-50 transition-colors">+ New</Link>
          </div>
        </div>

        {isLoading && <div className="card p-10 text-center text-slate-400 animate-pulse">Loading…</div>}

        {!isLoading && campaigns.length === 0 && (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-3">🤲</div>
            <p className="font-bold text-slate-900">No campaigns yet</p>
            <p className="text-sm text-slate-500 mt-1 mb-4">Start a campaign to raise support from the community.</p>
            <Link to="/campaigns/create" className="btn-primary inline-block px-6 py-2.5">Start a Campaign</Link>
          </div>
        )}

        <div className="space-y-3">
          {campaigns.map((c: CampaignItem) => {
            const pct = c.goalAmount > 0 ? Math.min(100, Math.round((c.raisedAmount / c.goalAmount) * 100)) : null;
            return (
              <div key={c.id} className="card overflow-hidden">
                <div className="flex gap-4 p-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                    {c.imageUrl ? (
                      <img src={c.imageUrl} alt={c.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full gradient-brand flex items-center justify-center text-2xl opacity-70">🤲</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link to={`/campaigns/${c.id}`} className="font-bold text-slate-900 hover:text-blue-700 transition-colors leading-tight block">{c.title}</Link>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${c.status === 'ACTIVE' ? 'bg-blue-100 text-blue-700' : c.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{c.status}</span>
                      <span className="text-xs text-slate-400">{timeAgo(c.createdAt)}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1.5">
                      <span className="font-bold text-slate-800">₹{c.raisedAmount.toLocaleString()}</span> raised · {c.donorCount} donors
                      {pct !== null && <span className="ml-1 text-blue-600">({pct}%)</span>}
                    </div>
                    {pct !== null && (
                      <div className="mt-1.5 h-1.5 bg-slate-100 rounded-full overflow-hidden w-full">
                        <div className="h-full gradient-brand rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    )}
                  </div>
                </div>
                <div className="border-t border-slate-100 px-4 py-2.5 flex gap-2">
                  <Link to={`/campaigns/${c.id}`} className="text-xs text-blue-600 font-semibold hover:underline">View</Link>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center pt-2">
          <Link to="/campaigns" className="text-sm text-slate-400 hover:text-slate-600">← All campaigns</Link>
        </div>
      </div>
    </Layout>
  );
}
