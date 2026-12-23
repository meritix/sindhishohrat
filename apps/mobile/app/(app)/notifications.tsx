import { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';
import { api } from '../../src/lib/api';
import { io } from 'socket.io-client';
import type { NotificationItem } from '@ss/shared';

const API_URL = process.env['EXPO_PUBLIC_API_URL'] ?? 'http://localhost:4000';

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

export default function NotificationsScreen() {
  const { accessToken } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api.get<{ data: NotificationItem[] }>('/notifications');
      setNotifications(r.data.data);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { load().finally(() => setLoading(false)); }, [load]);

  // Listen for live notifications on /chat socket
  useEffect(() => {
    if (!accessToken) return;
    const socket = io(`${API_URL}/chat`, {
      auth: { token: accessToken },
      transports: ['websocket'],
    });
    socket.on('notification:new', () => { void load(); });
    return () => { socket.disconnect(); };
  }, [accessToken, load]);

  async function markAllRead() {
    await api.post('/notifications/read-all').catch(() => {});
    void load();
  }

  async function handlePress(n: NotificationItem) {
    if (!n.read) {
      await api.post(`/notifications/${n.id}/read`).catch(() => {});
      setNotifications((prev) => prev.map((x) => x.id === n.id ? { ...x, read: true } : x));
    }
    if (n.type === 'CONNECTION_REQUEST' || n.type === 'CONNECTION_ACCEPTED') {
      router.push('/(app)/connections');
    } else {
      router.push('/(app)/feed');
    }
  }

  const unread = notifications.filter((n) => !n.read).length;

  if (loading) return <View style={s.center}><ActivityIndicator color="#1d4ed8" /></View>;

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={s.back}>←</Text>
        </TouchableOpacity>
        <Text style={s.title}>Notifications</Text>
        {unread > 0 && (
          <TouchableOpacity onPress={markAllRead}>
            <Text style={s.markAll}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(n) => n.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor="#1d4ed8" />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyText}>No notifications yet</Text>
          </View>
        }
        renderItem={({ item: n }) => {
          const name = `${n.actor.firstName} ${n.actor.lastName}`;
          const initials = name.split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase();
          return (
            <TouchableOpacity style={[s.row, !n.read && s.rowUnread]} onPress={() => handlePress(n)}>
              <View style={s.iconWrap}>
                {n.actor.avatarUrl
                  ? <Image source={{ uri: n.actor.avatarUrl }} style={s.avatar} />
                  : <View style={s.avatarPlaceholder}><Text style={s.avatarInitials}>{initials}</Text></View>
                }
                <Text style={s.typeIcon}>{notifIcon(n.type)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.body}>{n.body}</Text>
                <Text style={s.ts}>{timeAgo(n.createdAt)}</Text>
              </View>
              {!n.read && <View style={s.dot} />}
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: '#e5e7eb', gap: 10 },
  back: { fontSize: 20, color: '#1d4ed8' },
  title: { flex: 1, fontSize: 17, fontWeight: 'bold', color: '#111827' },
  markAll: { fontSize: 13, color: '#1d4ed8' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  rowUnread: { backgroundColor: '#eff6ff' },
  iconWrap: { position: 'relative', width: 44 },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  avatarPlaceholder: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#dbeafe', alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { color: '#1d4ed8', fontWeight: 'bold', fontSize: 15 },
  typeIcon: { position: 'absolute', bottom: -2, right: -4, fontSize: 14 },
  body: { fontSize: 14, color: '#111827', lineHeight: 20 },
  ts: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#1d4ed8' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { color: '#9ca3af', fontSize: 14 },
});
