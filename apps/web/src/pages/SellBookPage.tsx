import { useState, useRef, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { booksApi } from '../lib/booksApi';
import { Layout } from '../components/Layout';
import type { BookCondition } from '@ss/shared';
import { CONDITION_LABELS, BOOK_SUBJECTS } from '@ss/shared';

const CONDITIONS: BookCondition[] = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR'];

export function SellBookPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [subject, setSubject] = useState('');
  const [customSubject, setCustomSubject] = useState('');
  const [condition, setCondition] = useState<BookCondition>('GOOD');
  const [price, setPrice] = useState('');
  const [sellerNote, setSellerNote] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const mut = useMutation({
    mutationFn: () => booksApi.create({
      title,
      author: author || undefined,
      subject: subject === 'Other' ? customSubject || undefined : subject || undefined,
      condition,
      price: price ? parseInt(price) : 0,
      sellerNote: sellerNote || undefined,
    }, image ?? undefined),
    onSuccess: (data) => navigate(`/books/${data.id}`),
  });

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setImage(f);
    setPreview(URL.createObjectURL(f));
  };

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-5">
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-6">
            <h1 className="text-2xl font-black text-white">Sell a Book</h1>
            <p className="text-blue-100 text-sm mt-1">List a second-hand book for the community</p>
          </div>
          <form onSubmit={(e: FormEvent) => { e.preventDefault(); mut.mutate(); }} className="p-6 space-y-5">
            {/* Image upload */}
            <div>
              <div className="relative h-40 rounded-xl overflow-hidden cursor-pointer border-2 border-dashed border-slate-300 hover:border-blue-400 transition-colors bg-slate-50"
                onClick={() => fileRef.current?.click()}>
                {preview ? (
                  <img src={preview} alt="" className="w-full h-full object-contain" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                    <span className="text-4xl">📸</span>
                    <span className="text-sm">Add book photo (optional)</span>
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImage} />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-1.5">Book title *</label>
              <input value={title} onChange={e => setTitle(e.target.value)} className="input-field w-full" placeholder="e.g. Indian Polity by M. Laxmikanth" required minLength={2} />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-1.5">Author</label>
              <input value={author} onChange={e => setAuthor(e.target.value)} className="input-field w-full" placeholder="Author name" />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">Subject / Category</label>
              <div className="flex flex-wrap gap-1.5">
                {BOOK_SUBJECTS.map(s => (
                  <button key={s} type="button" onClick={() => setSubject(s === subject ? '' : s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${subject === s ? 'gradient-brand text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                    {s}
                  </button>
                ))}
              </div>
              {subject === 'Other' && (
                <input value={customSubject} onChange={e => setCustomSubject(e.target.value)} className="input-field w-full mt-2 text-sm" placeholder="Specify subject…" />
              )}
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">Condition *</label>
              <div className="grid grid-cols-4 gap-2">
                {CONDITIONS.map(c => (
                  <button key={c} type="button" onClick={() => setCondition(c)}
                    className={`py-2.5 rounded-xl border-2 text-xs font-bold transition-all ${condition === c ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}>
                    {CONDITION_LABELS[c]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-1.5">Price (₹)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                <input type="number" min={0} value={price} onChange={e => setPrice(e.target.value)} className="input-field w-full pl-8" placeholder="0 for free / donation" />
              </div>
              <p className="text-xs text-slate-400 mt-1">Leave 0 to give it away for free</p>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-1.5">Seller's note</label>
              <textarea value={sellerNote} onChange={e => setSellerNote(e.target.value)} rows={3} className="input-field w-full resize-none" placeholder="Any details about the book's condition, edition, highlights, etc." />
            </div>

            {mut.isError && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">Failed to list book. Please try again.</p>}

            <div className="flex gap-3">
              <button type="button" onClick={() => navigate('/books')} className="btn-secondary flex-1 py-2.5">Cancel</button>
              <button type="submit" disabled={!title.trim() || mut.isPending} className="btn-primary flex-1 py-2.5 disabled:opacity-50">
                {mut.isPending ? 'Listing…' : 'List Book'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
