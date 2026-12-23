import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { connectionsApi } from '../lib/connectionsApi';
import { Layout } from '../components/Layout';
import { Avatar } from '../components/Avatar';
import { CheckIcon } from '../components/Icons';
import type { UserProfile } from '@ss/shared';

type Tab = 'connections' | 'pending' | 'suggestions';

function PersonCard({ user, actions }: { user: UserProfile; actions: React.ReactNode }) {
  const name = `${user.firstName} ${user.lastName}`;
  return (
    <div className="card card-hover p-4 flex items-center gap-4">
      <Link to={`/profile/${user.id}`} className="shrink-0">
        <Avatar url={user.avatarUrl} name={name} size="lg" />
      </Link>
      <div className="flex-1 min-w-0">
        <Link to={`/profile/${user.id}`} className="font-bold text-slate-900 text-sm hover:text-blue-700 hover:underline block">
          {name}
        </Link>
        {user.headline && <p className="text-xs text-slate-500 truncate mt-0.5">{user.headline}</p>}
      </div>
      <div className="shrink-0 flex gap-2">{actions}</div>
    </div>
  );
}

export function ConnectionsPage() {
  const [sp] = useSearchParams();
  const initTab = (sp.get('tab') as Tab | null) ?? 'connections';
  const [tab, setTab] = useState<Tab>(initTab);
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
  const { data: suggestions = [], isLoading: loadSugg } = useQuery({
    queryKey: ['connections-suggestions'],
    queryFn: () => connectionsApi.suggestions(30),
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

  const TABS: { key: Tab; label: string }[] = [
    { key: 'connections', label: 'My Connections' },
    { key: 'pending', label: `Pending${pending.length > 0 ? ` (${pending.length})` : ''}` },
    { key: 'suggestions', label: 'People you may know' },
  ];

  const loading = tab === 'connections' ? loadConn : tab === 'pending' ? loadPending : loadSugg;

  return (
    <Layout hideSidebars>
      <div className="max-w-2xl mx-auto py-6 px-4 space-y-4">
        {/* Header */}
        <div className="card p-4">
          <h1 className="text-lg font-bold text-slate-900">My Network</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage your professional connections</p>
        </div>

        {/* Tabs */}
        <div className="card p-1 flex gap-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 py-2 text-sm font-semibold rounded-xl transition-all duration-150 ${
                tab === t.key
                  ? 'gradient-brand text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading && (
          <div className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="card p-4 animate-pulse flex gap-4">
                <div className="w-12 h-12 rounded-full bg-slate-200" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-3 bg-slate-200 rounded w-32" />
                  <div className="h-2 bg-slate-200 rounded w-24" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* My Connections */}
        {!loading && tab === 'connections' && (
          <div className="space-y-2">
            {connections.length === 0 && (
              <div className="card p-12 text-center">
                <div className="text-4xl mb-3">🤝</div>
                <p className="font-bold text-slate-900">No connections yet</p>
                <p className="text-sm text-slate-500 mt-1">Find people you may know and connect with them.</p>
                <button onClick={() => setTab('suggestions')} className="mt-4 btn-primary mx-auto">Find connections</button>
              </div>
            )}
            {connections.map((c) => (
              <PersonCard key={c.id} user={c.user} actions={
                <Link to={`/profile/${c.user.id}`} className="btn-ghost text-xs border border-slate-200">View profile</Link>
              } />
            ))}
          </div>
        )}

        {/* Pending */}
        {!loading && tab === 'pending' && (
          <div className="space-y-2">
            {pending.length === 0 && (
              <div className="card p-12 text-center">
                <div className="text-4xl mb-3">📬</div>
                <p className="font-bold text-slate-900">No pending requests</p>
                <p className="text-sm text-slate-500 mt-1">When someone sends you a request, it'll appear here.</p>
              </div>
            )}
            {pending.map((c) => (
              <PersonCard key={c.id} user={c.user} actions={
                <div className="flex gap-2">
                  <button className="btn-primary text-xs py-1.5 flex items-center gap-1" onClick={() => acceptMut.mutate(c.id)} disabled={acceptMut.isPending}>
                    <CheckIcon className="w-3 h-3" /> Accept
                  </button>
                  <button className="text-xs border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-full px-3 py-1.5" onClick={() => rejectMut.mutate(c.id)} disabled={rejectMut.isPending}>
                    Decline
                  </button>
                </div>
              } />
            ))}
          </div>
        )}

        {/* Suggestions */}
        {!loading && tab === 'suggestions' && (
          <div className="space-y-2">
            {suggestions.length === 0 && (
              <div className="card p-12 text-center">
                <div className="text-4xl mb-3">👥</div>
                <p className="font-bold text-slate-900">No suggestions right now</p>
                <p className="text-sm text-slate-500 mt-1">Check back as more members join.</p>
              </div>
            )}
            {suggestions.map((u: UserProfile) => (
              <PersonCard key={u.id} user={u} actions={
                <button className="btn-secondary text-xs py-1.5" onClick={() => sendMut.mutate(u.id)} disabled={sendMut.isPending}>+ Connect</button>
              } />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
