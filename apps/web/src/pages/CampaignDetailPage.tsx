import { useState, FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { donationsApi } from '../lib/donationsApi';
import { Avatar } from '../components/Avatar';
import { Layout } from '../components/Layout';
import type { DonationItem } from '@ss/shared';
import { useAuth } from '../contexts/AuthContext';

function ProgressBar({ raised, goal }: { raised: number; goal: number }) {
  if (!goal) return null;
  const pct = Math.min(100, Math.round((raised / goal) * 100));
  return (
    <div>
      <div className="flex justify-between text-sm mb-2">
        <span className="font-black text-2xl gradient-brand-text">₹{raised.toLocaleString()}</span>
        <span className="text-slate-500 self-end text-sm">of ₹{goal.toLocaleString()} goal</span>
      </div>
      <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full gradient-brand rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
      <div className="text-xs text-slate-400 mt-1">{pct}% funded</div>
    </div>
  );
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  return `${d} days ago`;
}

export function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [donated, setDonated] = useState(false);

  const { data: campaign, isLoading } = useQuery({
    queryKey: ['campaign', id],
    queryFn: () => donationsApi.getOne(id!),
    enabled: !!id,
  });

  const donateMut = useMutation({
    mutationFn: () => donationsApi.donate(id!, parseInt(amount), message || undefined, isAnonymous),
    onSuccess: () => {
      setDonated(true);
      setShowForm(false);
      qc.invalidateQueries({ queryKey: ['campaign', id] });
      qc.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });

  const completeMut = useMutation({
    mutationFn: () => donationsApi.complete(id!),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['campaign', id] }),
  });

  const cancelMut = useMutation({
    mutationFn: () => donationsApi.cancel(id!),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['campaign', id] }),
  });

  if (isLoading) return <Layout><div className="max-w-2xl mx-auto px-4 py-10 text-center text-slate-400 animate-pulse">Loading campaign…</div></Layout>;
  if (!campaign) return <Layout><div className="max-w-2xl mx-auto px-4 py-10 text-center"><p>Campaign not found.</p><Link to="/campaigns" className="btn-primary mt-4 inline-block">← Back</Link></div></Layout>;

  const isMine = user?.id === campaign.createdBy.id;
  const daysLeft = campaign.endDate ? Math.max(0, Math.ceil((new Date(campaign.endDate).getTime() - Date.now()) / 86400000)) : null;
  const presets = [100, 500, 1000, 2000, 5000];

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        <div className="card overflow-hidden">
          {/* Cover */}
          <div className="relative h-52 bg-slate-100">
            {campaign.imageUrl ? (
              <img src={campaign.imageUrl} alt={campaign.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full gradient-brand flex items-center justify-center">
                <span className="text-7xl opacity-40">🤲</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <Link to="/campaigns" className="absolute top-3 left-4 text-white/80 text-sm hover:text-white">← Campaigns</Link>
            {campaign.status !== 'ACTIVE' && (
              <span className={`absolute top-3 right-4 text-xs font-bold px-3 py-1 rounded-full ${campaign.status === 'COMPLETED' ? 'bg-emerald-500 text-white' : 'bg-slate-600 text-white'}`}>
                {campaign.status === 'COMPLETED' ? '✓ Completed' : 'Cancelled'}
              </span>
            )}
            {daysLeft !== null && campaign.status === 'ACTIVE' && (
              <span className="absolute top-3 right-4 text-xs font-bold bg-amber-500 text-white px-3 py-1 rounded-full">
                {daysLeft === 0 ? 'Last day!' : `${daysLeft} days left`}
              </span>
            )}
          </div>

          <div className="p-5 space-y-5">
            <div>
              <h1 className="text-2xl font-black text-slate-900 leading-tight">{campaign.title}</h1>
              <div className="flex items-center gap-2 mt-2">
                <Avatar url={campaign.createdBy.avatarUrl} name={`${campaign.createdBy.firstName} ${campaign.createdBy.lastName}`} size="xs" />
                <Link to={`/profile/${campaign.createdBy.id}`} className="text-sm text-slate-500 hover:text-blue-700">
                  {campaign.createdBy.firstName} {campaign.createdBy.lastName}
                </Link>
                <span className="text-slate-300">·</span>
                <span className="text-xs text-slate-400">{timeAgo(campaign.createdAt)}</span>
              </div>
            </div>

            {/* Progress */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4">
              {campaign.goalAmount > 0 ? (
                <ProgressBar raised={campaign.raisedAmount} goal={campaign.goalAmount} />
              ) : (
                <div className="text-center">
                  <div className="text-3xl font-black gradient-brand-text">₹{campaign.raisedAmount.toLocaleString()}</div>
                  <div className="text-sm text-slate-500 mt-0.5">raised from the community</div>
                </div>
              )}
              <div className="flex gap-4 mt-3 text-xs text-slate-500">
                <span>🤝 {campaign.donorCount} {campaign.donorCount === 1 ? 'donor' : 'donors'}</span>
                {daysLeft !== null && <span>⏰ {daysLeft === 0 ? 'Last day' : `${daysLeft} days left`}</span>}
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="font-bold text-slate-900 mb-2">About this campaign</h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{campaign.description}</p>
            </div>

            {/* Donate CTA */}
            {!isMine && campaign.status === 'ACTIVE' && !donated && (
              <div>
                {!showForm ? (
                  <button onClick={() => { if (!user) { window.location.href = '/login'; return; } setShowForm(true); }} className="btn-primary w-full py-3 text-lg font-black">
                    🤲 Donate Now
                  </button>
                ) : (
                  <form onSubmit={(e: FormEvent) => { e.preventDefault(); if (parseInt(amount) >= 1) donateMut.mutate(); }} className="border border-blue-200 rounded-2xl p-5 bg-blue-50/50 space-y-4">
                    <h3 className="font-bold text-slate-900">Your pledge</h3>
                    <div className="flex flex-wrap gap-2">
                      {presets.map(p => (
                        <button key={p} type="button" onClick={() => setAmount(String(p))}
                          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${amount === String(p) ? 'gradient-brand text-white' : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-300'}`}>
                          ₹{p.toLocaleString()}
                        </button>
                      ))}
                    </div>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                      <input type="number" min={1} value={amount} onChange={e => setAmount(e.target.value)} className="input-field w-full pl-8" placeholder="Custom amount" />
                    </div>
                    <textarea value={message} onChange={e => setMessage(e.target.value)} rows={2} className="input-field w-full resize-none text-sm" placeholder="Add a message of support (optional)" />
                    <div className="flex items-center gap-2">
                      <input id="anon" type="checkbox" checked={isAnonymous} onChange={e => setIsAnonymous(e.target.checked)} className="w-4 h-4 accent-blue-600" />
                      <label htmlFor="anon" className="text-sm text-slate-600">Donate anonymously</label>
                    </div>
                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg">
                      ⚠️ This is a pledge. The campaign creator will reach out to coordinate the actual transfer.
                    </p>
                    {donateMut.isError && <p className="text-sm text-red-600">Failed to record pledge. Please try again.</p>}
                    <div className="flex gap-3">
                      <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1 py-2.5">Cancel</button>
                      <button type="submit" disabled={!amount || parseInt(amount) < 1 || donateMut.isPending} className="btn-primary flex-1 py-2.5 font-bold disabled:opacity-50">
                        {donateMut.isPending ? 'Recording…' : `Pledge ₹${parseInt(amount) > 0 ? parseInt(amount).toLocaleString() : '—'}`}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {donated && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center">
                <div className="text-3xl mb-2">🎉</div>
                <p className="font-bold text-emerald-800">Thank you for your pledge!</p>
                <p className="text-sm text-emerald-700 mt-1">The campaign creator will contact you to complete the donation.</p>
              </div>
            )}

            {/* Owner controls */}
            {isMine && campaign.status === 'ACTIVE' && (
              <div className="flex gap-3 pt-2 border-t border-slate-100">
                <button onClick={() => completeMut.mutate()} disabled={completeMut.isPending} className="btn-secondary flex-1 py-2.5 text-sm text-emerald-700 hover:bg-emerald-50">
                  ✓ Mark Complete
                </button>
                <button onClick={() => { if (confirm('Cancel this campaign?')) cancelMut.mutate(); }} disabled={cancelMut.isPending} className="btn-secondary flex-1 py-2.5 text-sm text-red-600 hover:bg-red-50">
                  Cancel Campaign
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Donors list */}
        {campaign.donations.length > 0 && (
          <div className="card">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="font-bold text-slate-900">Donors ({campaign.donorCount})</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {campaign.donations.map((d: DonationItem) => (
                <div key={d.id} className="flex items-center gap-3 px-5 py-3">
                  {d.donor ? (
                    <Link to={`/profile/${d.donor.id}`} className="flex items-center gap-3 flex-1 hover:opacity-80">
                      <Avatar url={d.donor.avatarUrl} name={`${d.donor.firstName} ${d.donor.lastName}`} size="xs" />
                      <div>
                        <div className="text-sm font-bold text-slate-900">{d.donor.firstName} {d.donor.lastName}</div>
                        {d.message && <div className="text-xs text-slate-500 italic">"{d.message}"</div>}
                      </div>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-xs">🕵️</div>
                      <div>
                        <div className="text-sm font-bold text-slate-500">Anonymous</div>
                        {d.message && <div className="text-xs text-slate-400 italic">"{d.message}"</div>}
                      </div>
                    </div>
                  )}
                  <div className="text-right">
                    <div className="font-black text-slate-900">₹{d.amount.toLocaleString()}</div>
                    <div className="text-xs text-slate-400">{timeAgo(d.createdAt)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
