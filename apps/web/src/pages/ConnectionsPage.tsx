import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { connectionsApi } from '../lib/connectionsApi';
import type { UserProfile } from '@ss/shared';

type Tab = 'connections' | 'pending' | 'suggestions';

function UserCard({ user, actions }: { user: UserProfile; actions: React.ReactNode }) {
  const initials = `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200">
      <Link to={`/profile/${user.id}`} className="shrink-0">
        {user.avatarUrl
          ? <img src={user.avatarUrl} alt={`${user.firstName} ${user.lastName}`} className="w-12 h-12 rounded-full object-cover" />
          : <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">{initials}</div>
        }
      </Link>
      <div className="flex-1 min-w-0">
        <Link to={`/profile/${user.id}`} className="font-semibold text-gray-900 text-sm hover:underline">
          {user.firstName} {user.lastName}
        </Link>
        {user.headline && <p className="text-xs text-gray-500 truncate">{user.headline}</p>}
      </div>
      <div className="shrink-0">{actions}</div>
    </div>
  );
}

const btnPrimary = 'bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50';
const btnSecondary = 'border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50';
const btnDanger = 'border border-red-200 hover:bg-red-50 text-red-600 text-xs px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50';

export function ConnectionsPage() {
  const [tab, setTab] = useState<Tab>('connections');
  const qc = useQueryClient();

  const { data: connections = [], isLoading: loadConn } = useQuery({
    queryKey: ['connections'],
    queryFn: connectionsApi.list,
    enabled: tab === 'connections',
  });
  const { data: pending = [], isLoading: loadPending } = useQuery({
    queryKey: ['connections-pending'],
    queryFn: connectionsApi.pending,
    enabled: tab === 'pending',
  });
  const { data: suggestions = [], isLoading: loadSuggestions } = useQuery({
    queryKey: ['connections-suggestions'],
    queryFn: () => connectionsApi.suggestions(20),
    enabled: tab === 'suggestions',
  });

  const acceptMut = useMutation({
    mutationFn: (id: string) => connectionsApi.accept(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['connections'] }); qc.invalidateQueries({ queryKey: ['connections-pending'] }); },
  });
  const rejectMut = useMutation({
    mutationFn: (id: string) => connectionsApi.reject(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['connections-pending'] }),
  });
  const sendMut = useMutation({
    mutationFn: (receiverId: string) => connectionsApi.send(receiverId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['connections-suggestions'] }),
  });

  const tabs: { key: Tab; label: string }[] = [
    { key: 'connections', label: 'My Connections' },
    { key: 'pending', label: 'Pending' },
    { key: 'suggestions', label: 'People you may know' },
  ];

  const loading = tab === 'connections' ? loadConn : tab === 'pending' ? loadPending : loadSuggestions;

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-6">
        <Link to="/feed" className="text-lg font-bold text-blue-700">Sindhishohrat</Link>
        <Link to="/connections" className="text-sm font-medium text-blue-700">Connections</Link>
      </header>

      <main className="max-w-2xl mx-auto py-6 px-4">
        {/* Tabs */}
        <div className="flex gap-1 mb-4 bg-white rounded-xl border border-gray-200 p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${tab === t.key ? 'bg-blue-700 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading && <div className="text-center text-gray-400 py-10">Loading…</div>}

        {/* My Connections */}
        {!loading && tab === 'connections' && (
          <div className="space-y-2">
            {connections.length === 0 && <p className="text-center text-gray-400 py-10">No connections yet — try People you may know.</p>}
            {connections.map((c) => (
              <UserCard key={c.id} user={c.user} actions={
                <Link to={`/profile/${c.user.id}`} className={btnSecondary}>View profile</Link>
              } />
            ))}
          </div>
        )}

        {/* Pending */}
        {!loading && tab === 'pending' && (
          <div className="space-y-2">
            {pending.length === 0 && <p className="text-center text-gray-400 py-10">No pending requests.</p>}
            {pending.map((c) => (
              <UserCard key={c.id} user={c.user} actions={
                <div className="flex gap-2">
                  <button className={btnPrimary} onClick={() => acceptMut.mutate(c.id)} disabled={acceptMut.isPending}>Accept</button>
                  <button className={btnDanger} onClick={() => rejectMut.mutate(c.id)} disabled={rejectMut.isPending}>Decline</button>
                </div>
              } />
            ))}
          </div>
        )}

        {/* Suggestions */}
        {!loading && tab === 'suggestions' && (
          <div className="space-y-2">
            {suggestions.length === 0 && <p className="text-center text-gray-400 py-10">No suggestions right now.</p>}
            {suggestions.map((u) => (
              <UserCard key={u.id} user={u} actions={
                <button className={btnPrimary} onClick={() => sendMut.mutate(u.id)} disabled={sendMut.isPending}>Connect</button>
              } />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
