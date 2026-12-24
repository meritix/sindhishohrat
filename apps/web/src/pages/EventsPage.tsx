import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { eventsApi } from '../lib/eventsApi';
import { EVENT_CATEGORIES, EVENT_CATEGORY_EMOJI, type EventItem } from '@ss/shared';
import { Layout } from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';

function formatDate(iso: string) {
  const d = new Date(iso);
  return {
    day: d.getDate().toString().padStart(2, '0'),
    month: d.toLocaleString('en-IN', { month: 'short' }).toUpperCase(),
    year: d.getFullYear(),
    time: d.toLocaleString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }),
    full: d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  };
}

function isPast(iso: string) { return new Date(iso) < new Date(); }

function EventCard({ event }: { event: EventItem }) {
  const dt = formatDate(event.date);
  const past = isPast(event.date);
  const emoji = EVENT_CATEGORY_EMOJI[event.category ?? ''] ?? '📅';

  return (
    <Link to={`/events/${event.id}`} className="group flex gap-0 rounded-2xl overflow-hidden border border-slate-200 bg-white hover:border-blue-200 hover:shadow-lg transition-all duration-200">
      {/* Date badge */}
      <div className={`flex flex-col items-center justify-center w-20 shrink-0 ${past ? 'bg-slate-200' : 'bg-gradient-to-b from-blue-600 to-indigo-700'}`}>
        <span className={`text-3xl font-black leading-none ${past ? 'text-slate-500' : 'text-white'}`}>{dt.day}</span>
        <span className={`text-xs font-bold tracking-widest mt-0.5 ${past ? 'text-slate-400' : 'text-blue-200'}`}>{dt.month}</span>
        <span className={`text-xs font-medium mt-0.5 ${past ? 'text-slate-400' : 'text-blue-200/80'}`}>{dt.year}</span>
      </div>
      {/* Content */}
      <div className="flex-1 p-4 min-w-0">
        <div className="flex items-start justify-between gap-2 flex-wrap mb-1.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            {event.category && (
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">{emoji} {event.category}</span>
            )}
            {event.isOnline && <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">🌐 Online</span>}
            {past && <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">Past</span>}
          </div>
          {event.isRegistered && <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full shrink-0">✓ Going</span>}
        </div>
        <h3 className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors leading-snug line-clamp-1">{event.title}</h3>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-slate-500">
          <span>🕐 {dt.time}</span>
          <span>📍 {event.location}</span>
          <span>👥 {event.attendeeCount} going</span>
          {event.maxAttendees && <span className={`font-semibold ${event.attendeeCount >= event.maxAttendees ? 'text-red-500' : 'text-slate-400'}`}>· {event.attendeeCount >= event.maxAttendees ? 'Full' : `${event.maxAttendees - event.attendeeCount} spots left`}</span>}
        </div>
        <p className="text-xs text-slate-400 mt-1.5 line-clamp-1">{event.description}</p>
      </div>
    </Link>
  );
}

export function EventsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['events', tab, category],
    queryFn: () => eventsApi.list({ past: tab === 'past', category: category || undefined }),
  });

  const { data: searchResults } = useQuery({
    queryKey: ['events-search', search],
    queryFn: () => eventsApi.search(search),
    enabled: search.length > 1,
  });

  const events = search.length > 1 ? (searchResults ?? []) : (data?.events ?? []);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-5">

        {/* Header */}
        <div className="card p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap mb-5">
            <div>
              <h1 className="text-2xl font-black text-slate-900">📅 Community Events</h1>
              <p className="text-sm text-slate-500 mt-0.5">Meetups, webinars, workshops and community gatherings</p>
            </div>
            {user && <Link to="/events/create" className="btn-primary text-sm px-5 py-2.5 font-bold shrink-0">+ Create Event</Link>}
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            <input
              className="input-field w-full pl-9"
              placeholder="Search events by title, location or category…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* Tabs + Category filter */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex bg-slate-100 rounded-xl p-1">
              {(['upcoming', 'past'] as const).map(t => (
                <button key={t} onClick={() => setTab(t)} className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-all capitalize ${tab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>{t}</button>
              ))}
            </div>
            <div className="flex-1 overflow-x-auto">
              <div className="flex gap-2 min-w-max">
                <button onClick={() => setCategory('')} className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-colors ${!category ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'}`}>All</button>
                {EVENT_CATEGORIES.map(c => (
                  <button key={c} onClick={() => setCategory(c === category ? '' : c)} className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-colors whitespace-nowrap ${category === c ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'}`}>
                    {EVENT_CATEGORY_EMOJI[c] ?? '📅'} {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Events list */}
        {isLoading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-24 rounded-2xl bg-slate-100 animate-pulse" />)}
          </div>
        ) : events.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-4">📅</div>
            <h3 className="text-lg font-bold text-slate-700">No events {tab === 'upcoming' ? 'coming up' : 'in the past'}</h3>
            <p className="text-sm text-slate-400 mt-2">Be the first to organise something for the community!</p>
            {user && <Link to="/events/create" className="btn-primary text-sm mt-5 inline-block px-6 py-2.5">Create an Event</Link>}
          </div>
        ) : (
          <div className="space-y-3">
            {events.map(e => <EventCard key={e.id} event={e} />)}
          </div>
        )}
      </div>
    </Layout>
  );
}
