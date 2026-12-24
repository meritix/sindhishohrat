import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { eventsApi } from '../lib/eventsApi';
import { EVENT_CATEGORIES } from '@ss/shared';

export function CreateEventPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [form, setForm] = useState({
    title: '', description: '', date: '', endDate: '',
    location: '', isOnline: false, eventUrl: '',
    category: '', maxAttendees: '',
  });
  const [error, setError] = useState('');

  const mut = useMutation({
    mutationFn: () => eventsApi.create({
      title: form.title, description: form.description,
      date: form.date, endDate: form.endDate || undefined,
      location: form.location, isOnline: form.isOnline,
      eventUrl: form.eventUrl || undefined,
      category: form.category || undefined,
      maxAttendees: form.maxAttendees ? parseInt(form.maxAttendees) : undefined,
    }),
    onSuccess: (event) => { qc.invalidateQueries({ queryKey: ['events'] }); navigate(`/events/${event.id}`); },
    onError: (e: { response?: { data?: { error?: { message?: string } } } }) =>
      setError(e.response?.data?.error?.message ?? 'Failed to create event'),
  });

  const set = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }));
  const required = form.title && form.description && form.date && form.location;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <Link to="/events" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 mb-5 transition-colors">
          ← Back to Events
        </Link>

        <div className="card p-6 sm:p-8">
          <h1 className="text-2xl font-black text-slate-900 mb-1">Create an Event</h1>
          <p className="text-sm text-slate-500 mb-6">Organise something for the Sindhi community</p>

          {error && <div className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-xl p-3 mb-5">{error}</div>}

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Event Title *</label>
              <input className="input-field w-full" placeholder="e.g. Sindhi Youth Conclave 2027, UPSC Study Circle" value={form.title} onChange={e => set('title', e.target.value)} />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Date & Time *</label>
                <input type="datetime-local" className="input-field w-full" value={form.date} onChange={e => set('date', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">End Date & Time</label>
                <input type="datetime-local" className="input-field w-full" value={form.endDate} onChange={e => set('endDate', e.target.value)} />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Category</label>
                <select className="input-field w-full" value={form.category} onChange={e => set('category', e.target.value)}>
                  <option value="">Select category</option>
                  {EVENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Max Attendees</label>
                <input type="number" className="input-field w-full" placeholder="Leave blank for unlimited" min="1" value={form.maxAttendees} onChange={e => set('maxAttendees', e.target.value)} />
              </div>
            </div>

            {/* Online toggle */}
            <div className="p-4 border border-slate-200 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="font-bold text-slate-800 text-sm">Online Event</div>
                  <div className="text-xs text-slate-500">Happening virtually / over the internet</div>
                </div>
                <button
                  type="button"
                  onClick={() => set('isOnline', !form.isOnline)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${form.isOnline ? 'bg-blue-600' : 'bg-slate-300'}`}
                >
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${form.isOnline ? 'left-5.5 translate-x-0.5' : 'left-0.5'}`} />
                </button>
              </div>
              {form.isOnline ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Meeting / Join Link</label>
                  <input className="input-field w-full" placeholder="https://meet.google.com/..." value={form.eventUrl} onChange={e => set('eventUrl', e.target.value)} />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Venue / Location *</label>
                  <input className="input-field w-full" placeholder="e.g. Mumbai · Town Hall, Dadar" value={form.location} onChange={e => set('location', e.target.value)} />
                </div>
              )}
            </div>
            {form.isOnline && (
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">City / Region *</label>
                <input className="input-field w-full" placeholder="e.g. Online – Pan India, Pune Region" value={form.location} onChange={e => set('location', e.target.value)} />
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">About this Event *</label>
              <textarea
                className="input-field w-full h-40 resize-none"
                placeholder="Describe the event, agenda, what attendees can expect, who should come…"
                value={form.description}
                onChange={e => set('description', e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => mut.mutate()}
              disabled={mut.isPending || !required}
              className="btn-primary flex-1 py-3 font-black"
            >
              {mut.isPending ? 'Creating…' : 'Create Event →'}
            </button>
            <Link to="/events" className="btn-secondary px-6 py-3 font-semibold">Cancel</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
