import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { booksApi } from '../lib/booksApi';
import { Avatar } from '../components/Avatar';
import { Layout } from '../components/Layout';
import { CONDITION_LABELS, CONDITION_COLORS } from '@ss/shared';
import { useAuth } from '../contexts/AuthContext';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  return `${d} days ago`;
}

export function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: book, isLoading } = useQuery({
    queryKey: ['book', id],
    queryFn: () => booksApi.getOne(id!),
    enabled: !!id,
  });

  const soldMut = useMutation({
    mutationFn: () => booksApi.markSold(id!),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['book', id] }),
  });

  const deleteMut = useMutation({
    mutationFn: () => booksApi.delete(id!),
    onSuccess: () => { window.location.href = '/books'; },
  });

  if (isLoading) return <Layout><div className="max-w-2xl mx-auto px-4 py-10 text-center text-slate-400 animate-pulse">Loading…</div></Layout>;
  if (!book) return <Layout><div className="max-w-2xl mx-auto px-4 py-10 text-center"><p className="text-slate-500">Book not found.</p><Link to="/books" className="btn-primary mt-4 inline-block px-5 py-2.5">← Back</Link></div></Layout>;

  const isMine = user?.id === book.seller.id;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        <div className="card overflow-hidden">
          {/* Book image */}
          <div className="relative bg-slate-100 h-56 sm:h-72 overflow-hidden">
            {book.imageUrl ? (
              <img src={book.imageUrl!} alt={book.title} className="w-full h-full object-contain" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-8xl opacity-20">📚</span>
              </div>
            )}
            {book.status === 'SOLD' && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <span className="text-white text-3xl font-black bg-red-600 px-6 py-2 rounded-full rotate-[-5deg] shadow-xl">SOLD</span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="p-5 space-y-4">
            <div>
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h1 className="text-2xl font-black text-slate-900 leading-tight">{book.title}</h1>
                  {book.author && <p className="text-slate-500 mt-0.5">by {book.author}</p>}
                </div>
                <span className={`text-2xl font-black px-3 py-1 rounded-xl ${book.price === 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-900'}`}>
                  {book.price === 0 ? '🎁 Free' : `₹${book.price}`}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${CONDITION_COLORS[book.condition]}`}>{CONDITION_LABELS[book.condition]}</span>
                {book.subject && <span className="text-xs bg-blue-100 text-blue-700 font-semibold px-2.5 py-1 rounded-full">{book.subject}</span>}
                <span className="text-xs text-slate-400">Listed {timeAgo(book.createdAt)}</span>
              </div>
            </div>

            {book.sellerNote && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                <p className="text-xs font-bold text-amber-700 mb-1">Seller's note</p>
                <p className="text-sm text-slate-700 leading-relaxed">{book.sellerNote}</p>
              </div>
            )}

            {/* Seller card */}
            <div className="border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Seller</p>
              <Link to={`/profile/${book.seller.id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                <Avatar url={book.seller.avatarUrl} name={`${book.seller.firstName} ${book.seller.lastName}`} size="md" />
                <div>
                  <div className="font-bold text-slate-900">{book.seller.firstName} {book.seller.lastName}</div>
                  {book.seller.headline && <div className="text-xs text-slate-500">{book.seller.headline}</div>}
                  {book.seller.currentCity && <div className="text-xs text-slate-400 mt-0.5">📍 {book.seller.currentCity}</div>}
                </div>
              </Link>
              {!isMine && book.status === 'AVAILABLE' && (
                <div className="mt-4 space-y-2">
                  <Link to={`/profile/${book.seller.id}`} className="btn-primary w-full text-center block py-2.5">
                    💬 Contact Seller
                  </Link>
                  <p className="text-xs text-slate-400 text-center">View their profile to send a message</p>
                </div>
              )}
            </div>

            {/* Owner controls */}
            {isMine && (
              <div className="flex gap-3 pt-2">
                {book.status === 'AVAILABLE' && (
                  <button onClick={() => soldMut.mutate()} disabled={soldMut.isPending} className="flex-1 btn-secondary py-2.5 text-sm font-bold">
                    {soldMut.isPending ? 'Marking…' : '✓ Mark as Sold'}
                  </button>
                )}
                <button onClick={() => { if (confirm('Remove this listing?')) deleteMut.mutate(); }} disabled={deleteMut.isPending} className="flex-1 btn-secondary py-2.5 text-sm text-red-600 hover:bg-red-50">
                  {deleteMut.isPending ? 'Removing…' : '🗑 Remove Listing'}
                </button>
              </div>
            )}

            <Link to="/books" className="block text-center text-sm text-slate-400 hover:text-slate-600 mt-2">← Back to marketplace</Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
