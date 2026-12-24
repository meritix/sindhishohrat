import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { directoryApi } from '../lib/directoryApi';
import type { DirectoryCategory } from '@ss/shared';
import { DIR_CATEGORY_LABELS, DIR_CATEGORY_EMOJI } from '@ss/shared';

const CATEGORIES = Object.keys(DIR_CATEGORY_LABELS) as DirectoryCategory[];

function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
        {hint && <span className="text-slate-400 font-normal ml-1">({hint})</span>}
      </label>
      {children}
    </div>
  );
}

export default function AddListingPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<DirectoryCategory>('OTHER');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('India');
  const [logoUrl, setLogoUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [tags, setTags] = useState('');
  const [error, setError] = useState('');

  const createMut = useMutation({
    mutationFn: () => directoryApi.create({
      name, description: description || undefined, category,
      phone: phone || undefined, email: email || undefined,
      website: website || undefined, address: address || undefined,
      city, state: state || undefined, country: country || 'India',
      logoUrl: logoUrl || undefined, coverUrl: coverUrl || undefined,
      tags: tags || undefined,
    }),
    onSuccess: (listing) => {
      qc.invalidateQueries({ queryKey: ['directory'] });
      navigate(`/directory/${listing.id}`);
    },
    onError: (e: any) => {
      const msg = e?.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : (msg ?? 'Failed to add listing'));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !city.trim()) { setError('Name and city are required'); return; }
    createMut.mutate();
  };

  const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100';

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link to="/directory" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 transition-colors mb-6">
          ← Back to Directory
        </Link>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8">
          <h1 className="text-2xl font-black text-slate-900 mb-1">Add a Listing</h1>
          <p className="text-slate-500 text-sm mb-6">List your Sindhi business or professional service</p>

          {error && (
            <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Business name */}
            <Field label="Business / Professional Name" required>
              <input value={name} onChange={e => setName(e.target.value)}
                placeholder="e.g. Advani Jewellers, Dr. Manohar Sindhi" className={inputCls} maxLength={150} />
            </Field>

            {/* Category */}
            <Field label="Category" required>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(c => (
                  <button key={c} type="button" onClick={() => setCategory(c)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors flex items-center gap-1 ${
                      category === c ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}>
                    <span>{DIR_CATEGORY_EMOJI[c]}</span> {DIR_CATEGORY_LABELS[c]}
                  </button>
                ))}
              </div>
            </Field>

            {/* Description */}
            <Field label="Description" hint="optional">
              <textarea value={description} onChange={e => setDescription(e.target.value)}
                rows={3} placeholder="What do you offer? Who should contact you?"
                className={`${inputCls} resize-none`} maxLength={1000} />
            </Field>

            {/* Location row */}
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="City" required>
                <input value={city} onChange={e => setCity(e.target.value)}
                  placeholder="e.g. Mumbai, Hyderabad, Ahmedabad" className={inputCls} />
              </Field>
              <Field label="State" hint="optional">
                <input value={state} onChange={e => setState(e.target.value)}
                  placeholder="e.g. Maharashtra" className={inputCls} />
              </Field>
            </div>

            <Field label="Address" hint="optional">
              <input value={address} onChange={e => setAddress(e.target.value)}
                placeholder="Street address or area" className={inputCls} />
            </Field>

            <Field label="Country" hint="optional">
              <input value={country} onChange={e => setCountry(e.target.value)}
                placeholder="India" className={inputCls} />
            </Field>

            {/* Contact row */}
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Phone" hint="optional">
                <input value={phone} onChange={e => setPhone(e.target.value)}
                  placeholder="+91 98765 43210" className={inputCls} />
              </Field>
              <Field label="Email" hint="optional">
                <input value={email} onChange={e => setEmail(e.target.value)}
                  type="email" placeholder="contact@business.com" className={inputCls} />
              </Field>
            </div>

            <Field label="Website" hint="optional">
              <input value={website} onChange={e => setWebsite(e.target.value)}
                placeholder="https://www.yourbusiness.com" className={inputCls} />
            </Field>

            {/* Images */}
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Logo URL" hint="optional">
                <input value={logoUrl} onChange={e => setLogoUrl(e.target.value)}
                  placeholder="https://…" className={inputCls} />
                {logoUrl && (
                  <img src={logoUrl} alt="logo" className="mt-2 w-16 h-16 rounded-xl object-cover border border-slate-200"
                    onError={e => (e.currentTarget.style.display = 'none')} />
                )}
              </Field>
              <Field label="Cover Image URL" hint="optional">
                <input value={coverUrl} onChange={e => setCoverUrl(e.target.value)}
                  placeholder="https://…" className={inputCls} />
                {coverUrl && (
                  <img src={coverUrl} alt="cover" className="mt-2 w-full h-20 rounded-xl object-cover border border-slate-200"
                    onError={e => (e.currentTarget.style.display = 'none')} />
                )}
              </Field>
            </div>

            {/* Tags */}
            <Field label="Tags" hint="comma-separated, optional">
              <input value={tags} onChange={e => setTags(e.target.value)}
                placeholder="jewellery, gold, silver, Sindhi, traditional"
                className={inputCls} />
            </Field>

            {/* Submit */}
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={createMut.isPending}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-colors">
                {createMut.isPending ? 'Adding…' : 'Add Listing'}
              </button>
              <Link to="/directory" className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-colors">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
