import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { marketplaceApi } from '../lib/marketplaceApi';
import type { ListingType, ListingCondition, MarketCategory } from '@ss/shared';
import {
  LISTING_TYPE_LABELS, LISTING_CONDITION_LABELS,
  MARKET_CATEGORY_LABELS, MARKET_CATEGORY_EMOJI,
} from '@ss/shared';

const TYPES = Object.keys(LISTING_TYPE_LABELS) as ListingType[];
const CONDITIONS = Object.keys(LISTING_CONDITION_LABELS) as ListingCondition[];
const CATEGORIES = Object.keys(MARKET_CATEGORY_LABELS) as MarketCategory[];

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

export default function PostAdPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const inp = 'w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<ListingType>('SELL');
  const [category, setCategory] = useState<MarketCategory>('OTHER');
  const [condition, setCondition] = useState<ListingCondition | ''>('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [images, setImages] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const needsPrice = type === 'SELL';
  const needsCondition = type === 'SELL' || type === 'EXCHANGE';

  const createMut = useMutation({
    mutationFn: () => marketplaceApi.create({
      title, description, type, category,
      condition: (condition || undefined) as ListingCondition | undefined,
      price: needsPrice && price ? parseFloat(price) : undefined,
      currency,
      images: images || undefined,
      city, state: state || undefined,
      phone: phone || undefined,
    }),
    onSuccess: (listing) => {
      qc.invalidateQueries({ queryKey: ['marketplace'] });
      navigate(`/marketplace/${listing.id}`);
    },
    onError: (e: any) => {
      const msg = e?.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : (msg ?? 'Failed to post ad'));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim() || !description.trim() || !city.trim()) {
      setError('Title, description and city are required');
      return;
    }
    createMut.mutate();
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link to="/marketplace" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 transition-colors mb-6">
          ← Back to Marketplace
        </Link>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8">
          <h1 className="text-2xl font-black text-slate-900 mb-1">Post an Ad</h1>
          <p className="text-slate-500 text-sm mb-6">List something for the Sindhi community</p>

          {error && (
            <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Type */}
            <Field label="Listing type" required>
              <div className="flex flex-wrap gap-2">
                {TYPES.map(t => (
                  <button key={t} type="button" onClick={() => setType(t)}
                    className={`text-sm font-bold px-4 py-2 rounded-xl border-2 transition-all ${
                      type === t ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}>
                    {LISTING_TYPE_LABELS[t]}
                  </button>
                ))}
              </div>
            </Field>

            {/* Category */}
            <Field label="Category" required>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(c => (
                  <button key={c} type="button" onClick={() => setCategory(c)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors flex items-center gap-1 ${
                      category === c ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}>
                    <span>{MARKET_CATEGORY_EMOJI[c]}</span> {MARKET_CATEGORY_LABELS[c]}
                  </button>
                ))}
              </div>
            </Field>

            {/* Title */}
            <Field label="Title" required>
              <input value={title} onChange={e => setTitle(e.target.value)}
                placeholder={type === 'BUY' ? 'e.g. Looking for iPhone 14 Pro' : 'e.g. Sony 43" Smart TV — excellent condition'}
                className={inp} maxLength={150} />
            </Field>

            {/* Description */}
            <Field label="Description" required>
              <textarea value={description} onChange={e => setDescription(e.target.value)}
                rows={4} placeholder="Describe what you're selling/buying, its condition, reason for selling, any defects, etc."
                className={`${inp} resize-none`} maxLength={2000} />
              <div className="text-right text-xs text-slate-400 mt-1">{description.length}/2000</div>
            </Field>

            {/* Price row */}
            {needsPrice && (
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <Field label="Price" hint="leave blank for 'price on request'">
                    <input value={price} onChange={e => setPrice(e.target.value)}
                      type="number" min="0" placeholder="0" className={inp} />
                  </Field>
                </div>
                <Field label="Currency">
                  <select value={currency} onChange={e => setCurrency(e.target.value)} className={`${inp} appearance-none`}>
                    <option value="INR">₹ INR</option>
                    <option value="USD">$ USD</option>
                    <option value="AED">AED</option>
                    <option value="GBP">£ GBP</option>
                  </select>
                </Field>
              </div>
            )}

            {/* Condition */}
            {needsCondition && (
              <Field label="Condition" hint="optional">
                <div className="flex flex-wrap gap-2">
                  {CONDITIONS.map(c => (
                    <button key={c} type="button" onClick={() => setCondition(condition === c ? '' : c)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${
                        condition === c ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}>
                      {LISTING_CONDITION_LABELS[c]}
                    </button>
                  ))}
                </div>
              </Field>
            )}

            {/* Images */}
            <Field label="Photos" hint="paste comma-separated image URLs">
              <textarea value={images} onChange={e => setImages(e.target.value)}
                rows={2} placeholder="https://example.com/img1.jpg, https://example.com/img2.jpg"
                className={`${inp} resize-none`} />
              {/* Preview */}
              {images && (
                <div className="flex gap-2 mt-2 flex-wrap">
                  {images.split(',').map(s => s.trim()).filter(Boolean).slice(0, 5).map((url, i) => (
                    <img key={i} src={url} alt="" className="w-16 h-16 rounded-lg object-cover border border-slate-200"
                      onError={e => (e.currentTarget.style.display = 'none')} />
                  ))}
                </div>
              )}
            </Field>

            {/* Location */}
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="City" required>
                <input value={city} onChange={e => setCity(e.target.value)}
                  placeholder="e.g. Mumbai" className={inp} />
              </Field>
              <Field label="State" hint="optional">
                <input value={state} onChange={e => setState(e.target.value)}
                  placeholder="e.g. Maharashtra" className={inp} />
              </Field>
            </div>

            {/* Phone */}
            <Field label="Contact phone" hint="optional — shown to buyers">
              <input value={phone} onChange={e => setPhone(e.target.value)}
                placeholder="+91 98765 43210" className={inp} />
            </Field>

            {/* Submit */}
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={createMut.isPending}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-colors">
                {createMut.isPending ? 'Posting…' : 'Post Ad'}
              </button>
              <Link to="/marketplace" className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-colors">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
