import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { institutionsApi } from '../lib/institutionsApi';
import { Avatar } from '../components/Avatar';
import { Layout } from '../components/Layout';
import { INSTITUTION_LABELS, INSTITUTION_EMOJI } from '@ss/shared';

export function InstitutionProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data: inst, isLoading } = useQuery({
    queryKey: ['institution', id],
    queryFn: () => institutionsApi.getOne(id!),
    enabled: !!id,
  });

  if (isLoading) return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-10 text-center text-slate-400 animate-pulse">Loading…</div>
    </Layout>
  );

  if (!inst) return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-10 text-center">
        <p className="text-slate-500">Institution not found.</p>
        <Link to="/institutions" className="btn-primary mt-4 inline-block px-5 py-2.5">← Back to Directory</Link>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        {/* Hero */}
        <div className="card overflow-hidden">
          <div className="gradient-brand h-24 relative">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_80%_30%,white,transparent)]" />
            <Link to="/institutions" className="absolute top-4 left-5 text-blue-200 text-sm hover:text-white">← Directory</Link>
          </div>
          <div className="-mt-8 px-6 pb-6">
            <div className="flex items-end gap-4 mb-3">
              {inst.logoUrl ? (
                <img src={inst.logoUrl} alt={inst.name} className="w-16 h-16 rounded-2xl object-cover border-4 border-white shadow-lg" />
              ) : (
                <div className="w-16 h-16 rounded-2xl gradient-brand flex items-center justify-center text-3xl border-4 border-white shadow-lg">
                  {INSTITUTION_EMOJI[inst.type]}
                </div>
              )}
              <div className="flex-1 min-w-0 pb-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-black text-slate-900 leading-tight">{inst.name}</h1>
                  {inst.isVerified && <span className="text-xs bg-emerald-100 text-emerald-700 font-bold px-2.5 py-0.5 rounded-full">✓ Verified</span>}
                </div>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <span className="text-xs bg-blue-100 text-blue-700 font-semibold px-2 py-0.5 rounded-full">{INSTITUTION_EMOJI[inst.type]} {INSTITUTION_LABELS[inst.type]}</span>
                  <span className="text-xs text-slate-500">📍 {inst.city}, {inst.state}</span>
                </div>
              </div>
            </div>
            {inst.description && <p className="text-sm text-slate-700 leading-relaxed mb-4">{inst.description}</p>}

            {/* Info grid */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              {inst.foundedYear && (
                <div className="bg-slate-50 rounded-xl px-4 py-3">
                  <div className="text-xs text-slate-400 font-medium mb-0.5">Founded</div>
                  <div className="font-bold text-slate-800">{inst.foundedYear}</div>
                </div>
              )}
              {inst.address && (
                <div className="bg-slate-50 rounded-xl px-4 py-3">
                  <div className="text-xs text-slate-400 font-medium mb-0.5">Address</div>
                  <div className="font-semibold text-slate-800 text-xs">{inst.address}</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Contact */}
        {(inst.phone || inst.email || inst.website) && (
          <div className="card px-6 py-5">
            <h2 className="font-bold text-slate-900 mb-3">Contact</h2>
            <div className="space-y-2 text-sm">
              {inst.phone && (
                <a href={`tel:${inst.phone}`} className="flex items-center gap-3 text-slate-700 hover:text-blue-700">
                  <span className="w-7 h-7 bg-blue-100 rounded-lg flex items-center justify-center text-base">📞</span>
                  {inst.phone}
                </a>
              )}
              {inst.email && (
                <a href={`mailto:${inst.email}`} className="flex items-center gap-3 text-slate-700 hover:text-blue-700">
                  <span className="w-7 h-7 bg-blue-100 rounded-lg flex items-center justify-center text-base">✉️</span>
                  {inst.email}
                </a>
              )}
              {inst.website && (
                <a href={inst.website} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-blue-700 hover:underline">
                  <span className="w-7 h-7 bg-blue-100 rounded-lg flex items-center justify-center text-base">🌐</span>
                  {inst.website.replace(/^https?:\/\//, '')}
                </a>
              )}
            </div>
          </div>
        )}

        {/* Added by */}
        <div className="card px-6 py-4 flex items-center gap-3">
          <Avatar url={inst.createdBy.avatarUrl} name={`${inst.createdBy.firstName} ${inst.createdBy.lastName}`} size="sm" />
          <div className="text-sm">
            <span className="text-slate-500">Added by </span>
            <Link to={`/profile/${inst.createdBy.id}`} className="font-semibold text-slate-800 hover:text-blue-700">
              {inst.createdBy.firstName} {inst.createdBy.lastName}
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
