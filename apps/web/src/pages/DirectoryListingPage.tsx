import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { directoryApi } from '../lib/directoryApi';
import { useAuth } from '../contexts/AuthContext';
import { DIR_CATEGORY_LABELS, DIR_CATEGORY_EMOJI, DIR_CATEGORY_COLORS } from '@ss/shared';

function InfoRow({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="text-xl shrink-0 mt-0.5">{icon}</span>
      <div>
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-0.5">{label}</div>
        <div className="text-sm text-slate-700">{children}</div>
      </div>
    </div>
  );
}

export default function DirectoryListingPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: listing, isLoading } = useQuery({
    queryKey: ['directory', id],
    queryFn: () => directoryApi.getOne(id!),
    enabled: !!id,
  });

  const removeMut = useMutation({
    mutationFn: () => directoryApi.remove(id!),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['directory'] }); navigate('/directory'); },
  });

  const verifyMut = useMutation({
    mutationFn: () => directoryApi.verify(id!),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['directory', id] }),
  });

  if (isLoading) return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-10 animate-pulse space-y-4">
        <div className="h-56 bg-slate-100 rounded-2xl" />
        <div className="h-7 bg-slate-100 rounded w-1/2" />
        <div className="h-4 bg-slate-100 rounded w-full" />
        <div className="h-4 bg-slate-100 rounded w-3/4" />
      </div>
    </Layout>
  );

  if (!listing) return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <div className="text-5xl mb-4">🗂️</div>
        <p className="text-slate-500 mb-4">Listing not found</p>
        <Link to="/directory" className="text-blue-600 hover:underline font-semibold">← Back to Directory</Link>
      </div>
    </Layout>
  );

  const isOwner = user?.id === listing.owner.id;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to="/directory" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 transition-colors mb-6">
          ← Back to Directory
        </Link>

        {/* Hero */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mb-6">
          {/* Cover */}
          <div className="relative h-48 bg-gradient-to-br from-slate-100 to-slate-200">
            {listing.coverUrl ? (
              <img src={listing.coverUrl} alt={listing.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-8xl opacity-10">
                {DIR_CATEGORY_EMOJI[listing.category]}
              </div>
            )}
          </div>

          <div className="px-6 pb-6">
            {/* Logo + name row */}
            <div className="flex items-end gap-4 -mt-8 mb-4">
              <div className="w-16 h-16 rounded-2xl bg-white shadow-md border border-slate-100 flex items-center justify-center overflow-hidden shrink-0 ring-4 ring-white">
                {listing.logoUrl ? (
                  <img src={listing.logoUrl} alt={listing.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl font-black text-slate-600">{listing.name.slice(0, 2).toUpperCase()}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-black text-slate-900">{listing.name}</h1>
                  {listing.isVerified && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold bg-blue-50 text-blue-600 px-2.5 py-0.5 rounded-full border border-blue-200">
                      ✓ Verified Sindhi Business
                    </span>
                  )}
                </div>
                <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full mt-1 ${DIR_CATEGORY_COLORS[listing.category]}`}>
                  {DIR_CATEGORY_EMOJI[listing.category]} {DIR_CATEGORY_LABELS[listing.category]}
                </span>
              </div>
            </div>

            {listing.description && (
              <p className="text-slate-600 text-sm leading-relaxed mb-5">{listing.description}</p>
            )}

            {/* Tags */}
            {listing.tags && (
              <div className="flex flex-wrap gap-1.5 mb-5">
                {listing.tags.split(',').map(t => t.trim()).filter(Boolean).map(t => (
                  <span key={t} className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">{t}</span>
                ))}
              </div>
            )}

            {/* Contact & info grid */}
            <div className="grid sm:grid-cols-2 gap-4 bg-slate-50 rounded-xl p-5">
              <InfoRow icon="📍" label="Location">
                {[listing.address, listing.city, listing.state, listing.country].filter(Boolean).join(', ')}
              </InfoRow>
              {listing.phone && (
                <InfoRow icon="📞" label="Phone">
                  <a href={`tel:${listing.phone}`} className="text-blue-600 hover:underline">{listing.phone}</a>
                </InfoRow>
              )}
              {listing.email && (
                <InfoRow icon="✉️" label="Email">
                  <a href={`mailto:${listing.email}`} className="text-blue-600 hover:underline">{listing.email}</a>
                </InfoRow>
              )}
              {listing.website && (
                <InfoRow icon="🔗" label="Website">
                  <a href={listing.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline truncate block">
                    {listing.website.replace(/^https?:\/\//, '')}
                  </a>
                </InfoRow>
              )}
            </div>

            {/* CTA buttons */}
            <div className="flex flex-wrap gap-3 mt-5">
              {listing.phone && (
                <a href={`tel:${listing.phone}`} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-colors">
                  📞 Call Now
                </a>
              )}
              {listing.website && (
                <a href={listing.website} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border-2 border-blue-200 text-blue-700 hover:bg-blue-50 font-bold text-sm px-5 py-2.5 rounded-xl transition-colors">
                  🌐 Visit Website
                </a>
              )}
              {listing.email && (
                <a href={`mailto:${listing.email}`}
                  className="inline-flex items-center gap-2 border-2 border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-sm px-5 py-2.5 rounded-xl transition-colors">
                  ✉️ Email
                </a>
              )}
              {listing.address && (
                <a
                  href={`https://www.google.com/maps/search/${encodeURIComponent(`${listing.name} ${listing.city}`)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border-2 border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-sm px-5 py-2.5 rounded-xl transition-colors">
                  📍 View on Map
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Listed by */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4">
          <Link to={`/profile/${listing.owner.id}`} className="group flex items-center gap-3 flex-1">
            <div className="w-11 h-11 rounded-full bg-slate-200 overflow-hidden shrink-0">
              {listing.owner.avatarUrl
                ? <img src={listing.owner.avatarUrl} alt={listing.owner.firstName} className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center font-bold text-slate-600">{listing.owner.firstName[0]}</div>}
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Listed by</div>
              <div className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors">
                {listing.owner.firstName} {listing.owner.lastName}
              </div>
              {listing.owner.headline && <div className="text-xs text-slate-400 line-clamp-1">{listing.owner.headline}</div>}
            </div>
          </Link>

          {/* Admin / owner actions */}
          <div className="flex gap-2">
            {user?.isAdmin && (
              <button onClick={() => verifyMut.mutate()} disabled={verifyMut.isPending}
                className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors ${
                  listing.isVerified
                    ? 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    : 'border-blue-200 text-blue-600 hover:bg-blue-50'
                }`}>
                {listing.isVerified ? '✓ Unverify' : '✓ Verify'}
              </button>
            )}
            {(isOwner || user?.isAdmin) && (
              <button
                onClick={() => { if (confirm('Remove this listing?')) removeMut.mutate(); }}
                disabled={removeMut.isPending}
                className="text-xs font-bold px-3 py-1.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors">
                🗑 Remove
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
