import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { booksApi } from '../lib/booksApi';
import { Layout } from '../components/Layout';
import { CONDITION_LABELS, CONDITION_COLORS } from '@ss/shared';
import type { BookItem } from '@ss/shared';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  return `${d}d ago`;
}

export function MyBooksPage() {
  const qc = useQueryClient();
  const { data: books = [], isLoading } = useQuery({ queryKey: ['my-books'], queryFn: booksApi.mine });

  const soldMut = useMutation({
    mutationFn: (id: string) => booksApi.markSold(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-books'] }),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => booksApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-books'] }),
  });

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-black text-white">My Book Listings</h1>
              <p className="text-blue-100 text-sm mt-0.5">{books.length} {books.length === 1 ? 'listing' : 'listings'}</p>
            </div>
            <Link to="/books/sell" className="bg-white text-blue-700 font-bold text-sm px-4 py-2 rounded-xl hover:bg-blue-50 transition-colors">+ Sell a Book</Link>
          </div>
        </div>

        {isLoading && (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="card p-4 animate-pulse h-24 bg-slate-100" />)}
          </div>
        )}

        {!isLoading && books.length === 0 && (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-3">📚</div>
            <p className="font-bold text-slate-900">No listings yet</p>
            <p className="text-sm text-slate-500 mt-1 mb-4">List a book and help a fellow community member!</p>
            <Link to="/books/sell" className="btn-primary inline-block px-6 py-2.5">List a Book</Link>
          </div>
        )}

        <div className="space-y-3">
          {books.map((book: BookItem) => (
            <div key={book.id} className="card overflow-hidden">
              <div className="flex gap-4 p-4">
                <div className="w-16 h-20 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                  {book.imageUrl ? (
                    <img src={book.imageUrl!} alt={book.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl opacity-30">📚</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/books/${book.id}`} className="font-bold text-slate-900 hover:text-blue-700 transition-colors leading-tight block">{book.title}</Link>
                  {book.author && <p className="text-xs text-slate-500">{book.author}</p>}
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${CONDITION_COLORS[book.condition]}`}>{CONDITION_LABELS[book.condition]}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${book.status === 'SOLD' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>{book.status === 'SOLD' ? 'Sold' : 'Available'}</span>
                    <span className="text-xs text-slate-400">{book.price === 0 ? 'Free' : `₹${book.price}`}</span>
                    <span className="text-xs text-slate-400">· {timeAgo(book.createdAt)}</span>
                  </div>
                </div>
              </div>
              <div className="border-t border-slate-100 px-4 py-2.5 flex gap-2">
                <Link to={`/books/${book.id}`} className="text-xs text-blue-600 font-semibold hover:underline">View</Link>
                {book.status === 'AVAILABLE' && (
                  <button onClick={() => soldMut.mutate(book.id)} disabled={soldMut.isPending} className="text-xs text-slate-500 font-semibold hover:text-slate-800 disabled:opacity-50">
                    Mark as Sold
                  </button>
                )}
                <button onClick={() => { if (confirm('Remove this listing?')) deleteMut.mutate(book.id); }} disabled={deleteMut.isPending} className="text-xs text-red-400 font-semibold hover:text-red-600 ml-auto disabled:opacity-50">
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center pt-2">
          <Link to="/books" className="text-sm text-slate-400 hover:text-slate-600">← Browse marketplace</Link>
        </div>
      </div>
    </Layout>
  );
}
