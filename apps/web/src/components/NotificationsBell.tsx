import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from '../lib/notificationsApi';
import { getSocket } from '../lib/socket';
import { useAuth } from '../contexts/AuthContext';
import { BellIcon } from './Icons';
import type { NotificationItem } from '@ss/shared';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

function notifIcon(type: NotificationItem['type']) {
  if (type === 'CONNECTION_REQUEST' || type === 'CONNECTION_ACCEPTED') return '🤝';
  if (type === 'POST_LIKE') return '👍';
  if (type === 'POST_COMMENT') return '💬';
  return '🔔';
}

export function NotificationsBell() {
  const { accessToken } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.list(),
    refetchInterval: 60000,
    enabled: !!accessToken,
  });

  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!accessToken) return;
    const socket = getSocket(accessToken);
    socket.on('notification:new', () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
    });
    return () => { socket.off('notification:new'); };
  }, [accessToken, qc]);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  async function handleMarkAll() {
    await notificationsApi.markAllRead();
    qc.invalidateQueries({ queryKey: ['notifications'] });
  }

  async function handleClick(n: NotificationItem) {
    if (!n.read) {
      await notificationsApi.markRead(n.id);
      qc.invalidateQueries({ queryKey: ['notifications'] });
    }
    setOpen(false);
    if ((n.type === 'POST_LIKE' || n.type === 'POST_COMMENT') && n.entityId) navigate('/feed');
    else if ((n.type === 'CONNECTION_REQUEST' || n.type === 'CONNECTION_ACCEPTED') && n.entityId) navigate('/connections');
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={`relative transition-colors ${open ? 'text-blue-700' : 'text-slate-500 hover:text-slate-800'}`}
        aria-label="Notifications"
      >
        <BellIcon className="w-6 h-6" />
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold min-w-[18px] h-[18px] px-0.5 rounded-full flex items-center justify-center leading-none">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3.5 gradient-brand">
            <span className="text-sm font-bold text-white">Notifications</span>
            {unread > 0 && (
              <button onClick={handleMarkAll} className="text-xs text-blue-100 hover:text-white transition-colors">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 && (
              <div className="py-12 text-center">
                <BellIcon className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No notifications yet</p>
              </div>
            )}
            {notifications.map((n) => (
              <button
                key={n.id}
                onClick={() => handleClick(n)}
                className={`w-full flex items-start gap-3 px-4 py-3.5 text-left hover:bg-slate-50 transition-colors ${!n.read ? 'bg-blue-50' : ''}`}
              >
                <span className="text-xl shrink-0">{notifIcon(n.type)}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-800 leading-snug">{n.body}</p>
                  <p className="text-xs text-slate-400 mt-1">{timeAgo(n.createdAt)}</p>
                </div>
                {!n.read && <div className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1.5" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
