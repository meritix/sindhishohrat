import { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../src/contexts/AuthContext';
import { api } from '../../../src/lib/api';
import type { ConversationItem } from '@ss/shared';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

export default function MessagesScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [convs, setConvs] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadConvs = useCallback(async () => {
    try {
      const r = await api.get<{ data: ConversationItem[] }>('/conversations');
      setConvs(r.data.data);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { loadConvs().finally(() => setLoading(false)); }, [loadConvs]);

  if (loading) return <View style={s.center}><ActivityIndicator color="#1d4ed8" /></View>;

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
          <Text style={s.back}>←</Text>
        </TouchableOpacity>
        <Text style={s.title}>Messages</Text>
      </View>

      <FlatList
        data={convs}
        keyExtractor={(c) => c.id}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyText}>No conversations yet.{'\n'}Message someone from their profile.</Text>
          </View>
        }
        renderItem={({ item: conv }) => {
          const name = `${conv.otherUser.firstName} ${conv.otherUser.lastName}`;
          const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
          return (
            <TouchableOpacity style={s.row} onPress={() => router.push(`/(app)/messages/${conv.id}`)}>
              {conv.otherUser.avatarUrl
                ? <Image source={{ uri: conv.otherUser.avatarUrl }} style={s.avatar} />
                : <View style={s.avatarPlaceholder}><Text style={s.avatarInitials}>{initials}</Text></View>
              }
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={s.name}>{name}</Text>
                  {conv.lastMessage && <Text style={s.ts}>{timeAgo(conv.lastMessage.createdAt)}</Text>}
                </View>
                {conv.lastMessage && <Text style={s.preview} numberOfLines={1}>{conv.lastMessage.content}</Text>}
              </View>
              {conv.unreadCount > 0 && (
                <View style={s.badge}>
                  <Text style={s.badgeText}>{conv.unreadCount}</Text>
                </View>
              )}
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
  header: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  back: { fontSize: 20, color: '#1d4ed8' },
  title: { fontSize: 17, fontWeight: 'bold', color: '#111827' },
  row: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  avatar: { width: 44, height: 44, borderRadius: 22, flexShrink: 0 },
  avatarPlaceholder: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#dbeafe', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarInitials: { color: '#1d4ed8', fontWeight: 'bold', fontSize: 15 },
  name: { fontSize: 14, fontWeight: '600', color: '#111827' },
  preview: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  ts: { fontSize: 11, color: '#9ca3af' },
  badge: { backgroundColor: '#1d4ed8', borderRadius: 10, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { color: '#9ca3af', textAlign: 'center', fontSize: 14 },
});
