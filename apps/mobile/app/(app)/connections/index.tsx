import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../../../src/lib/api';
import type { ConnectionItem } from '@ss/shared';

export default function ConnectionsScreen() {
  const router = useRouter();
  const [connections, setConnections] = useState<ConnectionItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ data: ConnectionItem[] }>('/connections')
      .then((r) => setConnections(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <View style={s.center}><ActivityIndicator color="#1d4ed8" /></View>;

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Text style={s.back}>← Back</Text></TouchableOpacity>
        <Text style={s.title}>My Connections</Text>
        <View style={{ width: 60 }} />
      </View>

      {connections.length === 0
        ? <View style={s.center}><Text style={s.empty}>No connections yet.</Text></View>
        : (
          <FlatList
            data={connections}
            keyExtractor={(c) => c.id}
            contentContainerStyle={{ padding: 12, gap: 8 }}
            renderItem={({ item: c }) => {
              const initials = `${c.user.firstName[0]}${c.user.lastName[0]}`.toUpperCase();
              return (
                <TouchableOpacity style={s.card} onPress={() => router.push(`/(app)/profile/${c.user.id}`)}>
                  {c.user.avatarUrl
                    ? <Image source={{ uri: c.user.avatarUrl }} style={s.avatar} />
                    : <View style={s.avatarPlaceholder}><Text style={s.initials}>{initials}</Text></View>
                  }
                  <View style={{ flex: 1 }}>
                    <Text style={s.name}>{c.user.firstName} {c.user.lastName}</Text>
                    {c.user.headline ? <Text style={s.headline} numberOfLines={1}>{c.user.headline}</Text> : null}
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        )
      }
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  back: { color: '#1d4ed8', fontSize: 15, width: 60 },
  title: { fontSize: 16, fontWeight: '600', color: '#111827' },
  empty: { color: '#9ca3af', fontSize: 15 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  avatarPlaceholder: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#dbeafe', alignItems: 'center', justifyContent: 'center' },
  initials: { color: '#1d4ed8', fontWeight: 'bold', fontSize: 16 },
  name: { fontSize: 14, fontWeight: '600', color: '#111827' },
  headline: { fontSize: 12, color: '#6b7280', marginTop: 1 },
});
