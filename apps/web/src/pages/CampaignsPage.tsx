import { Link } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { donationsApi } from '../lib/donationsApi';
import { Layout } from '../components/Layout';
import { Avatar } from '../components/Avatar';
import type { CampaignItem } from '@ss/shared';
import { useAuth } from '../contexts/AuthContext';

interface ListResult { campaigns: CampaignItem[]; nextCursor: string | null; }

function ProgressBar({ raised, goal }: { raised: number; goal: number }) {
  if (!goal) return null;
  const pct = Math.min(100, Math.round((raised / goal) * 100));
  return (
    <div className="mt-2.5">
      <div className="flex justify-between text-xs text-slate-500 mb-1">
        <span className="font-bold text-slate-800">₹{raised.toLocaleString()} raised</span>
        <span>of ₹{goal.toLocaleString()} goal</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full gradient-brand rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="text-right text-xs text-slate-400 mt-0.5">{pct}%</div>
    </div>
  );
}

function CampaignCard({ c }: { c: CampaignItem }) {
  const daysLeft = c.endDate ? Math.max(0, Math.ceil((new Date(c.endDate).getTime() - Date.now()) / 86400000)) : null;
  return (
    <Link to={`/campaigns/${c.id}`} className="card overflow-hidden hover:shadow-md transition-shadow group flex flex-col">
      <div className="h-40 relative bg-slate-100 overflow-hidden">
        {c.imageUrl ? (
          <img src={c.imageUrl} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full gradient-brand flex items-center justify-center opacity-80">
            <span className="text-5xl">🤲</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        {c.status !== 'ACTIVE' && (
          <span className={`absolute top-2 right-2 text-xs font-bold px-2.5 py-1 rounded-full ${c.status === 'COMPLETED' ? 'bg-emerald-500 text-white' : 'bg-slate-600 text-white'}`}>
            {c.status === 'COMPLETED' ? '✓ Completed' : 'Cancelled'}
          </span>
        )}
        {daysLeft !== null && c.status === 'ACTIVE' && (
          <span className="absolute top-2 right-2 text-xs font-bold bg-amber-500 text-white px-2.5 py-1 rounded-full">
            {daysLeft === 0 ? 'Last day!' : `${daysLeft}d left`}
          </span>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors leading-tight line-clamp-2">{c.title}</h3>
        <p className="text-xs text-slate-500 mt-1 line-clamp-2 flex-1">{c.description}</p>
        {c.goalAmount > 0 && <ProgressBar raised={c.raisedAmount} goal={c.goalAmount} />}
        {!c.goalAmount && (
          <div className="mt-2.5 text-xs text-slate-400">
            <span className="font-bold text-slate-700">₹{c.raisedAmount.toLocaleString()}</span> raised · {c.donorCount} donors
          </div>
        )}
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
          <Avatar url={c.createdBy.avatarUrl} name={`${c.createdBy.firstName} ${c.createdBy.lastName}`} size="xs" />
          <span className="text-xs text-slate-500 truncate">{c.createdBy.firstName} {c.createdBy.lastName}</span>
        </div>
      </div>
    </Link>
  );
}

export function CampaignsPage() {
  const { user } = useAuth();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery<ListResult>({
    queryKey: ['campaigns'],
    queryFn: ({ pageParam }) => donationsApi.list((pageParam as string) ?? undefined),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
  });

  const campaigns = data?.pages.flatMap((p: ListResult) => p.campaigns) ?? [];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-5 space-y-5">
        {/* Header */}
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-8 relative">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_70%_50%,white,transparent)]" />
            <div className="relative flex items-start justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-3xl font-black text-white mb-1">🤲 Campaigns & Donations</h1>
                <p className="text-blue-100 text-sm">Support causes and community members in need</p>
              </div>
              {user && (
                <Link to="/campaigns/create" className="bg-white text-blue-700 font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-blue-50 transition-colors shadow-sm shrink-0">
                  + Start a Campaign
                </Link>
              )}
            </div>
          </div>
          {user && (
            <div className="px-5 py-3 bg-gradient-to-b from-slate-50 to-white flex justify-end">
              <Link to="/campaigns/mine" className="btn-secondary text-sm py-2 px-4">My Campaigns</Link>
            </div>
          )}
        </div>

        {/* Stats banner */}
        {campaigns.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Active campaigns', value: campaigns.filter(c => c.status === 'ACTIVE').length, icon: '🔥' },
              { label: 'Total raised', value: `₹${campaigns.reduce((s, c) => s + c.raisedAmount, 0).toLocaleString()}`, icon: '💰' },
              { label: 'Total donors', value: campaigns.reduce((s, c) => s + c.donorCount, 0), icon: '🤝' },
            ].map(stat => (
              <div key={stat.label} className="card p-4 text-center">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-xl font-black text-slate-900">{stat.value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1,2,3].map(i => (
              <div key={i} className="card overflow-hidden animate-pulse">
                <div className="h-40 bg-slate-200" />
                <div className="p-4 space-y-2"><div className="h-4 bg-slate-200 rounded w-3/4" /><div className="h-3 bg-slate-200 rounded w-full" /></div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && campaigns.length === 0 && (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-3">🤲</div>
            <p className="font-bold text-slate-900">No campaigns yet</p>
            <p className="text-sm text-slate-500 mt-1 mb-4">Start a campaign to raise support from the community</p>
            {user && <Link to="/campaigns/create" className="btn-primary inline-block px-6 py-2.5">Start a Campaign</Link>}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((c: CampaignItem) => <CampaignCard key={c.id} c={c} />)}
        </div>

        {hasNextPage && (
          <div className="text-center">
            <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage} className="btn-secondary px-6 py-2.5 text-sm">
              {isFetchingNextPage ? 'Loading…' : 'Load more'}
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
