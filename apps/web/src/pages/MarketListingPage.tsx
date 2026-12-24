import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { marketplaceApi } from '../lib/marketplaceApi';
import { useAuth } from '../contexts/AuthContext';
import type { ListingStatus } from '@ss/shared';
import {
  LISTING_TYPE_LABELS, LISTING_TYPE_COLORS,
  MARKET_CATEGORY_LABELS, MARKET_CATEGORY_EMOJI,
  LISTING_CONDITION_LABELS, STATUS_COLORS,
} from '@ss/shared';

const STATUS_OPTIONS: ListingStatus[] = ['AVAILABLE', 'RESERVED', 'SOLD'];

export default function MarketListingPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [imgIdx, setImgIdx] = useState(0);

  const { data: listing, isLoading } = useQuery({
    queryKey: ['market', id],
    queryFn: () => marketplaceApi.getOne(id!),
    enabled: !!id,
  });

  const removeMut = useMutation({
    mutationFn: () => marketplaceApi.remove(id!),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['marketplace'] }); navigate('/marketplace'); },
  });

  const statusMut = useMutation({
    mutationFn: (status: ListingStatus) => marketplaceApi.update(id!, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['market', id] }),
  });

  if (isLoading) return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-10 animate-pulse space-y-4">
        <div className="h-72 bg-slate-100 rounded-2xl" />
        <div className="h-7 bg-slate-100 rounded w-2/3" />
        <div className="h-5 bg-slate-100 rounded w-1/4" />
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => <div key={i} className="h-4 bg-slate-100 rounded" />)}
        </div>
      </div>
    </Layout>
  );

  if (!listing) return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <div className="text-5xl mb-4">🛒</div>
        <p className="text-slate-500 mb-4">Listing not found</p>
        <Link to="/marketplace" className="text-blue-600 hover:underline font-semibold">← Back to Marketplace</Link>
      </div>
    </Layout>
  );

  const imgs = listing.images ? listing.images.split(',').map(s => s.trim()).filter(Boolean) : [];
  const isOwner = user?.id === listing.seller.id;
  const isSold = listing.status === 'SOLD';

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to="/marketplace" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 transition-colors mb-6">
          ← Back to Marketplace
        </Link>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mb-5">
          {/* Image gallery */}
          <div className="relative bg-slate-100 h-72">
            {imgs.length > 0 ? (
              <>
                <img src={imgs[imgIdx]} alt={listing.title} className="w-full h-full object-contain" />
                {imgs.length > 1 && (
                  <>
                    <button onClick={() => setImgIdx(i => (i - 1 + imgs.length) % imgs.length)}
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/40 hover:bg-black/60 text-white rounded-full flex items-center justify-center transition-colors">‹</button>
                    <button onClick={() => setImgIdx(i => (i + 1) % imgs.length)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/40 hover:bg-black/60 text-white rounded-full flex items-center justify-center transition-colors">›</button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {imgs.map((_, i) => (
                        <button key={i} onClick={() => setImgIdx(i)}
                          className={`w-2 h-2 rounded-full transition-colors ${i === imgIdx ? 'bg-white' : 'bg-white/40'}`} />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-8xl opacity-10">
                {MARKET_CATEGORY_EMOJI[listing.category]}
              </div>
            )}
            {/* Thumbnail strip */}
            {imgs.length > 1 && (
              <div className="absolute bottom-3 right-3 flex gap-1">
                {imgs.slice(0, 5).map((src, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`w-10 h-10 rounded-lg overflow-hidden border-2 transition-colors ${i === imgIdx ? 'border-blue-500' : 'border-white/60'}`}>
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            {isSold && (
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <span className="text-white font-black text-3xl bg-red-500/80 px-6 py-3 rounded-2xl rotate-[-12deg]">SOLD</span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Badges row */}
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${LISTING_TYPE_COLORS[listing.type]}`}>
                {LISTING_TYPE_LABELS[listing.type]}
              </span>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_COLORS[listing.status]}`}>
                {listing.status}
              </span>
              <span className="text-xs text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full">
                {MARKET_CATEGORY_EMOJI[listing.category]} {MARKET_CATEGORY_LABELS[listing.category]}
              </span>
              {listing.condition && (
                <span className="text-xs text-slate-500 bg-slate-50 px-2.5 py-1 rounded-full">
                  {LISTING_CONDITION_LABELS[listing.condition]}
                </span>
              )}
            </div>

            <h1 className="text-2xl font-black text-slate-900 mb-3">{listing.title}</h1>

            {/* Price */}
            <div className="mb-4">
              {listing.type === 'FREE' ? (
                <span className="text-3xl font-black text-emerald-600">FREE</span>
              ) : listing.type === 'EXCHANGE' ? (
                <span className="text-xl font-bold text-amber-600">Open to Exchange</span>
              ) : listing.type === 'BUY' ? (
                <span className="text-xl font-bold text-purple-600">Wanted — Make Offer</span>
              ) : listing.price ? (
                <span className="text-3xl font-black text-slate-900">
                  {listing.currency === 'INR' ? '₹' : listing.currency}{listing.price.toLocaleString('en-IN')}
                </span>
              ) : (
                <span className="text-lg text-slate-400">Price on request</span>
              )}
            </div>

            <p className="text-slate-600 text-sm leading-relaxed mb-5 whitespace-pre-line">{listing.description}</p>

            {/* Location + date */}
            <div className="flex items-center gap-3 text-sm text-slate-500 mb-5">
              <span>📍 {listing.city}{listing.state ? `, ${listing.state}` : ''}</span>
              <span>·</span>
              <span>Posted {new Date(listing.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>

            {/* Contact CTA */}
            {!isSold && listing.phone && (
              <a href={`tel:${listing.phone}`}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors">
                📞 Call Seller — {listing.phone}
              </a>
            )}
            {!isSold && !listing.phone && !isOwner && (
              <Link to={`/profile/${listing.seller.id}`}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors">
                💬 Message Seller
              </Link>
            )}
          </div>
        </div>

        {/* Seller card */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4 mb-5">
          <Link to={`/profile/${listing.seller.id}`} className="group flex items-center gap-3 flex-1">
            <div className="w-12 h-12 rounded-full bg-slate-200 overflow-hidden shrink-0">
              {listing.seller.avatarUrl
                ? <img src={listing.seller.avatarUrl} alt={listing.seller.firstName} className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center font-bold text-slate-600 text-lg">{listing.seller.firstName[0]}</div>}
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Listed by</div>
              <div className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                {listing.seller.firstName} {listing.seller.lastName}
              </div>
              {listing.seller.headline && <div className="text-xs text-slate-400 line-clamp-1 mt-0.5">{listing.seller.headline}</div>}
            </div>
          </Link>
        </div>

        {/* Owner controls */}
        {isOwner && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <p className="text-sm font-semibold text-slate-700 mb-3">Manage your listing</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {STATUS_OPTIONS.map(s => (
                <button key={s} onClick={() => statusMut.mutate(s)} disabled={statusMut.isPending || listing.status === s}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors ${
                    listing.status === s
                      ? `${STATUS_COLORS[s]} border-transparent`
                      : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}>
                  {s}
                </button>
              ))}
            </div>
            <button onClick={() => { if (confirm('Delete this listing permanently?')) removeMut.mutate(); }}
              disabled={removeMut.isPending}
              className="text-xs font-bold text-red-500 hover:text-red-700 transition-colors">
              🗑 Delete listing
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
