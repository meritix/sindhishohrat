import { useState, useRef, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { institutionsApi } from '../lib/institutionsApi';
import { Layout } from '../components/Layout';
import type { InstitutionType } from '@ss/shared';
import { INSTITUTION_LABELS, INSTITUTION_EMOJI } from '@ss/shared';

const TYPES = Object.keys(INSTITUTION_LABELS) as InstitutionType[];

export function AddInstitutionPage() {
  const navigate = useNavigate();
  const logoRef = useRef<HTMLInputElement>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '', type: '' as InstitutionType | '',
    description: '', address: '', city: '', state: '',
    phone: '', email: '', website: '', foundedYear: '',
  });

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }));

  function pickLogo(file: File) {
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = () => setLogoPreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  const mut = useMutation({
    mutationFn: () => institutionsApi.create({
      name: form.name, type: form.type || undefined,
      description: form.description || undefined, address: form.address || undefined,
      city: form.city, state: form.state,
      phone: form.phone || undefined, email: form.email || undefined,
      website: form.website || undefined,
      foundedYear: form.foundedYear ? +form.foundedYear : undefined,
    }, logoFile ?? undefined),
    onSuccess: (data) => navigate(`/institutions/${data.id}`),
  });

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-5">
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-5">
            <h1 className="text-xl font-black text-white">Add Institution</h1>
            <p className="text-blue-100 text-sm mt-0.5">List a Sindhi-run institution in the community directory</p>
          </div>
          <div className="p-6">
            {mut.isError && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">Submission failed. Please try again.</div>
            )}

            <form onSubmit={(e: FormEvent) => { e.preventDefault(); mut.mutate(); }} className="space-y-5">
              {/* Logo upload */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Logo <span className="font-normal text-slate-400">(optional)</span></label>
                <div className="flex items-center gap-4">
                  <div
                    className="w-16 h-16 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center cursor-pointer hover:border-blue-400 transition-colors overflow-hidden"
                    onClick={() => logoRef.current?.click()}
                  >
                    {logoPreview ? <img src={logoPreview} className="w-full h-full object-cover" alt="" /> : <span className="text-2xl text-slate-300">+</span>}
                  </div>
                  <p className="text-xs text-slate-400">JPG, PNG, WebP · Max 2MB</p>
                  <input ref={logoRef} type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={e => e.target.files?.[0] && pickLogo(e.target.files[0])} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Institution name *</label>
                <input required value={form.name} onChange={set('name')} className="input-field" placeholder="e.g. Sindhi Seva Trust Hostel" />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Type *</label>
                <select required value={form.type} onChange={set('type')} className="input-field">
                  <option value="">Select type…</option>
                  {TYPES.map(t => <option key={t} value={t}>{INSTITUTION_EMOJI[t]} {INSTITUTION_LABELS[t]}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
                <textarea value={form.description} onChange={set('description')} rows={3} className="input-field resize-none" placeholder="What does this institution do? Who does it serve?" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">City *</label>
                  <input required value={form.city} onChange={set('city')} className="input-field" placeholder="e.g. Mumbai" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">State *</label>
                  <input required value={form.state} onChange={set('state')} className="input-field" placeholder="e.g. Maharashtra" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Address</label>
                <input value={form.address} onChange={set('address')} className="input-field" placeholder="Street address" />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone</label>
                  <input type="tel" value={form.phone} onChange={set('phone')} className="input-field" placeholder="+91…" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
                  <input type="email" value={form.email} onChange={set('email')} className="input-field" placeholder="info@…" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Founded year</label>
                  <input type="number" min={1800} max={2100} value={form.foundedYear} onChange={set('foundedYear')} className="input-field" placeholder="e.g. 1985" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Website</label>
                <input type="url" value={form.website} onChange={set('website')} className="input-field" placeholder="https://…" />
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800">
                ℹ️ Your submission will be reviewed by an admin before it appears in the directory. This usually takes 24–48 hours.
              </div>

              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={mut.isPending || !form.name || !form.type || !form.city || !form.state} className="flex-1 gradient-brand text-white font-bold py-3 rounded-xl hover:opacity-90 disabled:opacity-60 shadow-lg shadow-blue-200">
                  {mut.isPending ? 'Submitting…' : 'Submit for Review'}
                </button>
                <button type="button" onClick={() => navigate('/institutions')} className="btn-secondary px-5">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
