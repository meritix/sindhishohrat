import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { booksApi } from '../lib/booksApi';
import { Layout } from '../components/Layout';
import { Avatar } from '../components/Avatar';
import type { BookItem, BookCondition } from '@ss/shared';
import { CONDITION_LABELS, CONDITION_COLORS, BOOK_SUBJECTS } from '@ss/shared';
import { useAuth } from '../contexts/AuthContext';

interface ListResult { books: BookItem[]; nextCursor: string | null; }

const CONDITIONS: BookCondition[] = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR'];

function BookCard({ book }: { book: BookItem }) {
  return (
    <Link to={`/books/${book.id}`} className="card overflow-hidden hover:shadow-md transition-shadow group flex flex-col">
      <div className="h-40 relative bg-slate-100 overflow-hidden">
        {book.imageUrl ? (
          <img src={book.imageUrl} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-6xl opacity-30">📚</span>
          </div>
        )}
        <div className="absolute top-2 left-2 flex gap-1.5 flex-wrap">
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${CONDITION_COLORS[book.condition]}`}>{CONDITION_LABELS[book.condition]}</span>
          {book.status === 'SOLD' && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">Sold</span>}
        </div>
        <div className="absolute bottom-2 right-2">
          <span className={`text-sm font-black px-2.5 py-1 rounded-full shadow ${book.price === 0 ? 'bg-emerald-500 text-white' : 'bg-white text-slate-900'}`}>
            {book.price === 0 ? 'Free' : `₹${book.price}`}
          </span>
        </div>
      </div>
      <div className="p-3.5 flex-1 flex flex-col">
        <h3 className="font-bold text-slate-900 text-sm leading-tight line-clamp-2 group-hover:text-blue-700 transition-colors">{book.title}</h3>
        {book.author && <p className="text-xs text-slate-500 mt-0.5">{book.author}</p>}
        {book.subject && <span className="mt-1.5 inline-block text-xs bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded-full self-start">{book.subject}</span>}
        <div className="mt-auto pt-3 flex items-center gap-2">
          <Avatar url={book.seller.avatarUrl} name={`${book.seller.firstName} ${book.seller.lastName}`} size="xs" />
          <span className="text-xs text-slate-500 truncate">{book.seller.firstName} {book.seller.lastName}{book.seller.currentCity ? ` · ${book.seller.currentCity}` : ''}</span>
        </div>
      </div>
    </Link>
  );
}

export function BooksPage() {
  const [subject, setSubject] = useState('');
  const [condition, setCondition] = useState<BookCondition | ''>('');
  const [freeOnly, setFreeOnly] = useState(false);
  const [search, setSearch] = useState('');
  const { user } = useAuth();

  const { data: searchData } = useQuery({
    queryKey: ['book-search', search],
    queryFn: () => booksApi.search(search),
    enabled: search.length >= 2,
  });

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery<ListResult>({
    queryKey: ['books', subject, condition, freeOnly],
    queryFn: ({ pageParam }) => booksApi.list({ subject: subject || undefined, condition: condition || undefined, cursor: (pageParam as string) ?? undefined, freeOnly }),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
  });

  const allBooks = data?.pages.flatMap((p: ListResult) => p.books) ?? [];
  const displayed = search.length >= 2 ? (searchData ?? []) : allBooks;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-5 space-y-5">
        {/* Header */}
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-8 relative">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_70%_50%,white,transparent)]" />
            <div className="relative flex items-start justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-3xl font-black text-white mb-1">📚 Books Marketplace</h1>
                <p className="text-blue-100 text-sm">Buy & sell second-hand books within the Sindhi community</p>
              </div>
              {user && (
                <Link to="/books/sell" className="bg-white text-blue-700 font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-blue-50 transition-colors shadow-sm shrink-0">
                  + Sell a Book
                </Link>
              )}
            </div>
          </div>

          <div className="px-5 py-4 bg-gradient-to-b from-slate-50 to-white flex flex-wrap gap-3 items-center">
            <input value={search} onChange={e => setSearch(e.target.value)} className="input-field flex-1 min-w-48 py-2 text-sm" placeholder="Search by title, author or subject…" />
            {user && <Link to="/books/mine" className="btn-secondary text-sm py-2 px-4 shrink-0">My Listings</Link>}
          </div>

          {search.length < 2 && (
            <div className="px-5 pb-4 space-y-3">
              {/* Subject filter */}
              <div className="flex flex-wrap gap-1.5">
                <button onClick={() => setSubject('')} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${subject === '' ? 'gradient-brand text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>All Subjects</button>
                {BOOK_SUBJECTS.slice(0, 7).map(s => (
                  <button key={s} onClick={() => setSubject(s === subject ? '' : s)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${subject === s ? 'gradient-brand text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{s}</button>
                ))}
              </div>
              {/* Condition + free filter */}
              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="text-xs text-slate-400 font-semibold mr-1">Condition:</span>
                {CONDITIONS.map(c => (
                  <button key={c} onClick={() => setCondition(c === condition ? '' : c)} className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${condition === c ? CONDITION_COLORS[c] + ' ring-2 ring-offset-1 ring-blue-300' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{CONDITION_LABELS[c]}</button>
                ))}
                <button onClick={() => setFreeOnly(!freeOnly)} className={`ml-2 px-3 py-1 rounded-full text-xs font-bold transition-all ${freeOnly ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>🎁 Free only</button>
              </div>
            </div>
          )}
        </div>

        {/* Loading skeletons */}
        {isLoading && search.length < 2 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="card overflow-hidden animate-pulse">
                <div className="h-40 bg-slate-200" />
                <div className="p-3.5 space-y-2"><div className="h-4 bg-slate-200 rounded w-3/4" /><div className="h-3 bg-slate-200 rounded w-1/2" /></div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && displayed.length === 0 && (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-3">📚</div>
            <p className="font-bold text-slate-900">{search.length >= 2 ? 'No books found' : 'No books listed yet'}</p>
            <p className="text-sm text-slate-500 mt-1 mb-4">Be the first to list a book for the community!</p>
            {user && <Link to="/books/sell" className="btn-primary inline-block px-6 py-2.5">Sell a Book</Link>}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {displayed.map((b: BookItem) => <BookCard key={b.id} book={b} />)}
        </div>

        {hasNextPage && search.length < 2 && (
          <div className="text-center">
            <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage} className="btn-secondary px-6 py-2.5 text-sm">
              {isFetchingNextPage ? 'Loading…' : 'Load more'}
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
