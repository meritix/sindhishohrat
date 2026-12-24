import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { eventsApi } from '../lib/eventsApi';
import { EVENT_CATEGORY_EMOJI } from '@ss/shared';
import { useAuth } from '../contexts/AuthContext';

function formatDate(iso: string) {
  const d = new Date(iso);
  return {
    day: d.getDate(),
    month: d.toLocaleString('en-IN', { month: 'long' }),
    year: d.getFullYear(),
    time: d.toLocaleString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }),
    weekday: d.toLocaleString('en-IN', { weekday: 'long' }),
    short: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
  };
}

function isPast(iso: string) { return new Date(iso) < new Date(); }

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: event, isLoading } = useQuery({
    queryKey: ['event', id],
    queryFn: () => eventsApi.getOne(id!),
    enabled: !!id,
  });

  const registerMut = useMutation({
    mutationFn: () => eventsApi.register(id!),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['event', id] }),
  });

  const unregisterMut = useMutation({
    mutationFn: () => eventsApi.unregister(id!),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['event', id] }),
  });

  const cancelMut = useMutation({
    mutationFn: () => eventsApi.cancel(id!),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['events'] }); navigate('/events'); },
  });

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!event) return <div className="min-h-screen flex items-center justify-center text-slate-500">Event not found</div>;

  const dt = formatDate(event.date);
  const endDt = event.endDate ? formatDate(event.endDate) : null;
  const past = isPast(event.date);
  const isOrganizer = user?.id === event.organizer.id;
  const isAdmin = (user as { isAdmin?: boolean })?.isAdmin;
  const isFull = event.maxAttendees != null && event.attendeeCount >= event.maxAttendees;
  const emoji = EVENT_CATEGORY_EMOJI[event.category ?? ''] ?? '📅';

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <div className={`${event.coverImageUrl ? '' : 'bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800'} relative`}>
        {event.coverImageUrl ? (
          <>
            <img src={event.coverImageUrl} alt="" className="w-full h-64 sm:h-80 object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          </>
        ) : (
          <div className="h-56 sm:h-64 flex items-center justify-center">
            <span className="text-8xl opacity-20">{emoji}</span>
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
          <div className="max-w-3xl mx-auto">
            {event.category && (
              <span className="inline-block text-xs font-bold bg-white/20 backdrop-blur text-white px-3 py-1 rounded-full mb-3">{emoji} {event.category}</span>
            )}
            <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">{event.title}</h1>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <Link to="/events" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 transition-colors">
          ← Back to Events
        </Link>

        {/* Info row */}
        <div className="grid sm:grid-cols-3 gap-4">
          {/* Date/time */}
          <div className="card p-5 flex items-center gap-4 sm:flex-col sm:items-center sm:text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex flex-col items-center justify-center text-white shrink-0">
              <span className="text-xl font-black leading-none">{dt.day}</span>
              <span className="text-xs font-bold tracking-wide">{dt.month.slice(0,3).toUpperCase()}</span>
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm">{dt.weekday}</div>
              <div className="text-xs text-slate-500">{dt.month} {dt.day}, {dt.year}</div>
              <div className="text-xs font-semibold text-blue-700 mt-0.5">
                {dt.time}{endDt ? ` – ${endDt.time}` : ''}
              </div>
            </div>
          </div>
          {/* Location */}
          <div className="card p-5 flex items-center gap-4 sm:flex-col sm:items-center sm:text-center">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-2xl shrink-0">
              {event.isOnline ? '🌐' : '📍'}
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm">{event.isOnline ? 'Online Event' : 'In Person'}</div>
              <div className="text-xs text-slate-500 mt-0.5">{event.location}</div>
              {event.isOnline && event.eventUrl && (
                <a href={event.eventUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-blue-600 hover:underline mt-0.5 block">Join Link →</a>
              )}
            </div>
          </div>
          {/* Attendees */}
          <div className="card p-5 flex items-center gap-4 sm:flex-col sm:items-center sm:text-center">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center text-2xl shrink-0">👥</div>
            <div>
              <div className="font-black text-2xl text-slate-900">{event.attendeeCount}</div>
              <div className="text-xs text-slate-500">
                {event.maxAttendees ? `of ${event.maxAttendees} spots` : 'people going'}
              </div>
              {isFull && <div className="text-xs font-bold text-red-500 mt-0.5">Event Full</div>}
            </div>
          </div>
        </div>

        {/* Register CTA */}
        {!past && !isOrganizer && user && (
          event.isRegistered ? (
            <div className="card p-4 flex items-center justify-between gap-4 border-emerald-200 bg-emerald-50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center text-white font-black text-lg">✓</div>
                <div>
                  <div className="font-bold text-emerald-800 text-sm">You're going!</div>
                  <div className="text-xs text-emerald-600">You have registered for this event.</div>
                </div>
              </div>
              <button onClick={() => unregisterMut.mutate()} disabled={unregisterMut.isPending} className="text-sm text-emerald-700 font-semibold hover:text-red-600 border border-emerald-200 px-4 py-2 rounded-xl hover:border-red-200 hover:bg-red-50 transition-colors shrink-0">
                {unregisterMut.isPending ? 'Cancelling…' : 'Cancel RSVP'}
              </button>
            </div>
          ) : (
            <button
              onClick={() => registerMut.mutate()}
              disabled={registerMut.isPending || isFull}
              className={`w-full py-3.5 rounded-2xl font-black text-base transition-all ${isFull ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'btn-primary hover:scale-[1.01] shadow-lg'}`}
            >
              {registerMut.isPending ? 'Registering…' : isFull ? 'Event Full' : '✓ Register — It\'s Free'}
            </button>
          )
        )}

        {!user && !past && (
          <div className="card p-5 text-center border-blue-100 bg-blue-50">
            <p className="text-sm text-blue-700 font-medium mb-3">Sign in to register for this event</p>
            <div className="flex gap-3 justify-center">
              <Link to="/login" className="btn-secondary text-sm px-5 py-2">Login</Link>
              <Link to="/signup" className="btn-primary text-sm px-5 py-2">Join Free</Link>
            </div>
          </div>
        )}

        {past && <div className="card p-4 bg-slate-50 text-center text-sm text-slate-500 font-medium">This event has already taken place.</div>}

        {/* Description */}
        <div className="card p-6 sm:p-8">
          <h2 className="font-bold text-slate-900 mb-4 text-lg">About this Event</h2>
          <div className="text-slate-700 leading-relaxed whitespace-pre-wrap text-sm">{event.description}</div>
        </div>

        {/* Attendees */}
        {event.attendees.length > 0 && (
          <div className="card p-6">
            <h2 className="font-bold text-slate-900 mb-4">People Going <span className="text-slate-400 font-normal text-sm">({event.attendeeCount})</span></h2>
            <div className="flex flex-wrap gap-2">
              {event.attendees.map(({ user: u }) => (
                <Link key={u.id} to={`/profile/${u.id}`} className="flex items-center gap-2 bg-slate-50 hover:bg-blue-50 border border-slate-100 hover:border-blue-100 px-3 py-1.5 rounded-full transition-colors">
                  {u.avatarUrl ? (
                    <img src={u.avatarUrl} className="w-6 h-6 rounded-full object-cover" alt="" />
                  ) : (
                    <div className="w-6 h-6 rounded-full gradient-brand flex items-center justify-center text-white text-xs font-black">{u.firstName[0]}</div>
                  )}
                  <span className="text-xs font-semibold text-slate-700">{u.firstName} {u.lastName}</span>
                </Link>
              ))}
              {event.attendeeCount > 20 && (
                <div className="flex items-center px-3 py-1.5 rounded-full bg-slate-100 text-xs text-slate-500 font-medium">+{event.attendeeCount - 20} more</div>
              )}
            </div>
          </div>
        )}

        {/* Organizer */}
        <div className="card p-5 flex items-center gap-4">
          <Link to={`/profile/${event.organizer.id}`}>
            {event.organizer.avatarUrl ? (
              <img src={event.organizer.avatarUrl} className="w-14 h-14 rounded-full object-cover shrink-0" alt="" />
            ) : (
              <div className="w-14 h-14 rounded-full gradient-brand flex items-center justify-center text-white font-black text-xl shrink-0">{event.organizer.firstName[0]}</div>
            )}
          </Link>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-0.5">Organised by</div>
            <Link to={`/profile/${event.organizer.id}`} className="font-bold text-slate-900 hover:text-blue-700 transition-colors">{event.organizer.firstName} {event.organizer.lastName}</Link>
            {event.organizer.headline && <p className="text-xs text-slate-500 mt-0.5 truncate">{event.organizer.headline}</p>}
          </div>
          <Link to={`/profile/${event.organizer.id}`} className="btn-secondary text-xs px-4 py-2 shrink-0">View Profile</Link>
        </div>

        {/* Organizer controls */}
        {(isOrganizer || isAdmin) && event.isActive && (
          <div className="card p-4 border-red-100 bg-red-50 flex items-center justify-between gap-4">
            <p className="text-sm text-red-700 font-medium">You're organising this event.</p>
            <button
              onClick={() => { if (confirm('Cancel this event?')) cancelMut.mutate(); }}
              disabled={cancelMut.isPending}
              className="text-sm font-bold text-red-600 hover:text-red-800 border border-red-200 px-4 py-2 rounded-xl hover:bg-red-100 transition-colors shrink-0"
            >
              {cancelMut.isPending ? 'Cancelling…' : 'Cancel Event'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
