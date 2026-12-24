import { useState, useRef, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { donationsApi } from '../lib/donationsApi';
import { Layout } from '../components/Layout';

export function CreateCampaignPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [goalAmount, setGoalAmount] = useState('');
  const [endDate, setEndDate] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const mut = useMutation({
    mutationFn: () => donationsApi.create({
      title, description,
      goalAmount: goalAmount ? parseInt(goalAmount) : undefined,
      endDate: endDate || undefined,
    }, image ?? undefined),
    onSuccess: (data) => navigate(`/campaigns/${data.id}`),
  });

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setImage(f);
    setPreview(URL.createObjectURL(f));
  };

  const minDate = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-5">
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-6">
            <h1 className="text-2xl font-black text-white">Start a Campaign</h1>
            <p className="text-blue-100 text-sm mt-1">Raise support from the Sindhi community</p>
          </div>
          <form onSubmit={(e: FormEvent) => { e.preventDefault(); mut.mutate(); }} className="p-6 space-y-5">
            {/* Cover image */}
            <div>
              <div className="relative h-40 rounded-xl overflow-hidden cursor-pointer border-2 border-dashed border-slate-300 hover:border-blue-400 transition-colors bg-slate-50"
                onClick={() => fileRef.current?.click()}>
                {preview ? (
                  <img src={preview} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                    <span className="text-4xl">🖼️</span>
                    <span className="text-sm">Add campaign image (optional)</span>
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImage} />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-1.5">Campaign title *</label>
              <input value={title} onChange={e => setTitle(e.target.value)} className="input-field w-full" placeholder="e.g. Medical help for Ramesh family" required minLength={5} />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-1.5">Description * <span className="text-xs text-slate-400 font-normal">(explain the purpose and how funds will be used)</span></label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} rows={5} className="input-field w-full resize-none" placeholder="Describe your campaign in detail. Be transparent about how the money will be used." required minLength={20} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Goal amount (₹)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                  <input type="number" min={1} value={goalAmount} onChange={e => setGoalAmount(e.target.value)} className="input-field w-full pl-8" placeholder="Leave blank if open" />
                </div>
                <p className="text-xs text-slate-400 mt-1">Optional — shows a progress bar</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">End date</label>
                <input type="date" min={minDate} value={endDate} onChange={e => setEndDate(e.target.value)} className="input-field w-full" />
                <p className="text-xs text-slate-400 mt-1">Optional deadline</p>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800 leading-relaxed">
              <strong>Pledge-based system:</strong> Donors express intent to donate. As the campaign creator, you'll be responsible for coordinating the actual transfer of funds with each donor directly.
            </div>

            {mut.isError && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">Failed to create campaign. Please try again.</p>}

            <div className="flex gap-3">
              <button type="button" onClick={() => navigate('/campaigns')} className="btn-secondary flex-1 py-2.5">Cancel</button>
              <button type="submit" disabled={!title.trim() || description.trim().length < 20 || mut.isPending} className="btn-primary flex-1 py-2.5 disabled:opacity-50">
                {mut.isPending ? 'Creating…' : 'Launch Campaign'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
