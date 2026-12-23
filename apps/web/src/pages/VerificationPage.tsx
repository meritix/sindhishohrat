import { useState, useRef, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { verificationApi } from '../lib/verificationApi';
import { CheckIcon } from '../components/Icons';

const STEPS = [
  { n: 1, label: 'Fill village details' },
  { n: 2, label: 'Admin review (24–48h)' },
  { n: 3, label: 'Full access granted' },
];

export function VerificationPage() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ villageOrigin: '', districtOrigin: '', stateOrigin: '', currentCity: '', panchayatName: '' });
  const [docFile, setDocFile] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const { data: status } = useQuery({ queryKey: ['verification-status'], queryFn: verificationApi.getStatus });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const mut = useMutation({
    mutationFn: () => verificationApi.submit(form, docFile ?? undefined),
    onSuccess: () => setSubmitted(true),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    mut.mutate();
  }

  if (submitted || status?.status === 'PENDING') {
    return (
      <div className="min-h-screen bg-[#EEF2F8] flex items-center justify-center p-6">
        <div className="card max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">⏳</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Verification Pending</h2>
          <p className="text-slate-500 text-sm mb-6">Your village details have been submitted. Our admin team will verify them within 24–48 hours using MyPanchayat records.</p>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-left mb-6">
            <p className="text-xs font-bold text-amber-800 mb-2">While you wait, you can:</p>
            <div className="space-y-1 text-xs text-amber-700">
              <p>✅ Browse the feed</p>
              <p>✅ View Wall of Fame</p>
              <p>✅ See Village Rankings</p>
              <p>✅ View profiles & connections</p>
            </div>
          </div>
          <button onClick={() => navigate('/feed')} className="btn-primary w-full py-3">Go to Feed</button>
        </div>
      </div>
    );
  }

  if (status?.status === 'VERIFIED') {
    return (
      <div className="min-h-screen bg-[#EEF2F8] flex items-center justify-center p-6">
        <div className="card max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
            <CheckIcon className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">You're Verified! ✓</h2>
          <p className="text-slate-500 text-sm mb-6">Your village identity has been verified. You have full access to all features.</p>
          <button onClick={() => navigate('/feed')} className="btn-primary w-full py-3">Back to Feed</button>
        </div>
      </div>
    );
  }

  if (status?.status === 'REJECTED') {
    return (
      <div className="min-h-screen bg-[#EEF2F8] flex items-center justify-center p-6">
        <div className="card max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">❌</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Verification Rejected</h2>
          {status.verificationNote && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4 text-sm text-red-700">{status.verificationNote}</div>
          )}
          <p className="text-slate-500 text-sm mb-6">Please resubmit with correct information or upload a supporting document.</p>
          <button onClick={() => setSubmitted(false)} className="btn-primary w-full py-3">Resubmit</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-5/12 gradient-brand flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 w-64 h-64 rounded-full bg-white" />
          <div className="absolute bottom-10 left-10 w-48 h-48 rounded-full bg-white" />
        </div>
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <span className="text-white font-black text-xl">S</span>
          </div>
          <span className="text-white font-black text-lg">Sindhishohrat</span>
        </div>
        <div className="relative z-10 space-y-6">
          <h2 className="text-3xl font-bold text-white leading-snug">Verify your<br />village identity</h2>
          <p className="text-blue-100 text-sm leading-relaxed">We cross-check your village details with MyPanchayat records to ensure the data on our platform is authentic.</p>
          <div className="space-y-4">
            {STEPS.map(s => (
              <div key={s.n} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-sm shrink-0">{s.n}</div>
                <span className="text-blue-100 text-sm">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-blue-200 text-xs">Your data is secure and used only for verification</p>
      </div>

      {/* Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-[#EEF2F8]">
        <div className="w-full max-w-md">
          <div className="card p-8">
            <h1 className="text-xl font-bold text-slate-900 mb-1">Village Verification</h1>
            <p className="text-slate-500 text-sm mb-6">Fill in your village details. We'll verify within 24–48 hours.</p>

            {mut.isError && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">Submission failed. Please try again.</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Village / Town of origin *</label>
                <input required value={form.villageOrigin} onChange={set('villageOrigin')} className="input-field" placeholder="e.g. Rohri, Sukkur" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">District *</label>
                  <input required value={form.districtOrigin} onChange={set('districtOrigin')} className="input-field" placeholder="e.g. Sukkur" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">State / Province *</label>
                  <input required value={form.stateOrigin} onChange={set('stateOrigin')} className="input-field" placeholder="e.g. Sindh" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Your current city *</label>
                <input required value={form.currentCity} onChange={set('currentCity')} className="input-field" placeholder="e.g. Mumbai, Maharashtra" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Panchayat / Ward <span className="font-normal text-slate-400">(optional)</span></label>
                <input value={form.panchayatName} onChange={set('panchayatName')} className="input-field" placeholder="Panchayat name if known" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Supporting document <span className="font-normal text-slate-400">(optional — speeds verification)</span></label>
                <div
                  className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
                  onClick={() => fileRef.current?.click()}
                >
                  {docFile ? (
                    <p className="text-sm text-blue-700 font-medium">📎 {docFile.name}</p>
                  ) : (
                    <p className="text-sm text-slate-400">Click to upload ration card, voter ID, or school certificate<br /><span className="text-xs">PDF, JPG, PNG · Max 5MB</span></p>
                  )}
                </div>
                <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={e => setDocFile(e.target.files?.[0] ?? null)} />
              </div>
              <button type="submit" disabled={mut.isPending} className="w-full gradient-brand text-white font-bold py-3 rounded-xl hover:opacity-90 disabled:opacity-60 shadow-lg shadow-blue-200">
                {mut.isPending ? 'Submitting…' : 'Submit for Verification'}
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-slate-100 text-center">
              <button onClick={() => navigate('/feed')} className="text-sm text-slate-500 hover:text-slate-700">Skip for now — browse in read-only mode</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
