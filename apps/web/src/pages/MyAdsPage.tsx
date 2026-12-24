import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { marketplaceApi } from '../lib/marketplaceApi';
import type { ListingStatus } from '@ss/shared';
import { LISTING_TYPE_LABELS, LISTING_TYPE_COLORS, MARKET_CATEGORY_EMOJI, STATUS_COLORS } from '@ss/shared';

const STATUS_OPTIONS: ListingStatus[] = ['AVAILABLE', 'RESERVED', 'SOLD'];

export default function MyAdsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: listings = [], isLoading } = useQuery({
    queryKey: ['marketplace', 'mine'],
    queryFn: marketplaceApi.mine,
  });

  const removeMut = useMutation({
    mutationFn: (id: string) => marketplaceApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['marketplace', 'mine'] }),
  });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ListingStatus }) => marketplaceApi.update(id, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['marketplace', 'mine'] }),
  });

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-slate-900">My Ads</h1>
            <p className="text-slate-500 text-sm mt-0.5">Manage your marketplace listings</p>
          </div>
          <Link to="/marketplace/post" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors">
            + Post Ad
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 p-4 animate-pulse flex gap-4">
                <div className="w-20 h-20 bg-slate-100 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-100 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-1/4" />
                  <div className="h-6 bg-slate-100 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🛒</div>
            <p className="text-slate-500 font-medium">You haven't posted any ads yet</p>
            <Link to="/marketplace/post" className="mt-4 inline-block text-blue-600 font-semibold text-sm hover:underline">
              Post your first ad →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {listings.map(listing => {
              const imgs = listing.images ? listing.images.split(',').map((s: string) => s.trim()).filter(Boolean) : [];
              return (
                <div key={listing.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex gap-4">
                  {/* Thumbnail */}
                  <div className="w-20 h-20 rounded-xl bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                    {imgs[0] ? (
                      <img src={imgs[0]} alt={listing.title} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl opacity-30">{MARKET_CATEGORY_EMOJI[listing.category]}</span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link to={`/marketplace/${listing.id}`} className="font-bold text-slate-900 text-sm hover:text-blue-600 transition-colors line-clamp-1">
                        {listing.title}
                      </Link>
                      <span className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${LISTING_TYPE_COLORS[listing.type]}`}>
                        {LISTING_TYPE_LABELS[listing.type]}
                      </span>
                    </div>
                    <div className="text-sm font-black text-slate-800 mt-1">
                      {listing.type === 'FREE' ? '🟢 FREE' : listing.price ? `₹${listing.price.toLocaleString('en-IN')}` : '—'}
                    </div>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {STATUS_OPTIONS.map(s => (
                        <button key={s} onClick={() => statusMut.mutate({ id: listing.id, status: s })}
                          disabled={statusMut.isPending}
                          className={`text-xs font-bold px-2.5 py-1 rounded-lg transition-colors ${
                            listing.status === s
                              ? `${STATUS_COLORS[s]} cursor-default`
                              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                          }`}>
                          {s}
                        </button>
                      ))}
                      <button onClick={() => { if (confirm('Delete this ad?')) removeMut.mutate(listing.id); }}
                        disabled={removeMut.isPending}
                        className="text-xs text-red-400 hover:text-red-600 transition-colors ml-auto">
                        🗑
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
