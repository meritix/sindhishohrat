import { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../../src/lib/api';
import type { UserProfile, PostItem } from '@ss/shared';

type Tab = 'people' | 'posts';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

function Avatar({ url, name, size = 44 }: { url: string | null; name: string; size?: number }) {
  const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  if (url) return <Image source={{ uri: url }} style={{ width: size, height: size, borderRadius: size / 2 }} />;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: '#dbeafe', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#1d4ed8', fontWeight: 'bold', fontSize: size * 0.33 }}>{initials}</Text>
    </View>
  );
}

export default function SearchScreen() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<Tab>('people');
  const [people, setPeople] = useState<UserProfile[]>([]);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [fetching, setFetching] = useState(false);

  const doSearch = useCallback(async (query: string, type: Tab) => {
    if (query.length < 2) { setPeople([]); setPosts([]); return; }
    setFetching(true);
    try {
      if (type === 'people') {
        const r = await api.get<{ data: UserProfile[] }>(`/search/people?q=${encodeURIComponent(query)}`);
        setPeople(r.data.data);
      } else {
        const r = await api.get<{ data: PostItem[] }>(`/search/posts?q=${encodeURIComponent(query)}`);
        setPosts(r.data.data);
      }
    } catch { /* ignore */ }
    finally { setFetching(false); }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => doSearch(q, tab), 350);
    return () => clearTimeout(timer);
  }, [q, tab, doSearch]);

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 10 }}>
          <Text style={s.back}>←</Text>
        </TouchableOpacity>
        <View style={s.inputWrap}>
          <Text style={s.searchIcon}>🔍</Text>
          <TextInput
            style={s.input}
            placeholder="Search people and posts…"
            placeholderTextColor="#9ca3af"
            value={q}
            onChangeText={setQ}
            autoFocus
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
        </View>
      </View>

      {/* Tabs */}
      <View style={s.tabs}>
        {(['people', 'posts'] as Tab[]).map((t) => (
          <TouchableOpacity key={t} style={[s.tab, tab === t && s.tabActive]} onPress={() => setTab(t)}>
            <Text style={[s.tabText, tab === t && s.tabTextActive]}>{t.charAt(0).toUpperCase() + t.slice(1)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {fetching && <View style={s.center}><ActivityIndicator color="#1d4ed8" /></View>}

      {!fetching && q.length < 2 && (
        <View style={s.center}><Text style={s.hint}>Type at least 2 characters to search</Text></View>
      )}

      {!fetching && q.length >= 2 && tab === 'people' && (
        <FlatList
          data={people}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ padding: 12, gap: 8 }}
          ListEmptyComponent={<View style={s.center}><Text style={s.hint}>No people found for "{q}"</Text></View>}
          renderItem={({ item: person }) => {
            const name = `${person.firstName} ${person.lastName}`;
            return (
              <TouchableOpacity style={s.personCard} onPress={() => router.push(`/(app)/profile/${person.id}`)}>
                <Avatar url={person.avatarUrl} name={name} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={s.personName}>{name}</Text>
                  {person.headline ? <Text style={s.personHeadline} numberOfLines={1}>{person.headline}</Text> : null}
                </View>
                <Text style={s.viewLink}>→</Text>
              </TouchableOpacity>
            );
          }}
        />
      )}

      {!fetching && q.length >= 2 && tab === 'posts' && (
        <FlatList
          data={posts}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ padding: 12, gap: 10 }}
          ListEmptyComponent={<View style={s.center}><Text style={s.hint}>No posts found for "{q}"</Text></View>}
          renderItem={({ item: post }) => {
            const name = `${post.author.firstName} ${post.author.lastName}`;
            return (
              <TouchableOpacity style={s.postCard} onPress={() => router.push(`/(app)/profile/${post.author.id}`)}>
                <View style={s.postAuthorRow}>
                  <Avatar url={post.author.avatarUrl} name={name} size={36} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.personName}>{name}</Text>
                    <Text style={s.ts}>{timeAgo(post.createdAt)}</Text>
                  </View>
                </View>
                <Text style={s.postContent} numberOfLines={3}>{post.content}</Text>
                <View style={s.postMeta}>
                  <Text style={s.metaText}>👍 {post.likesCount}</Text>
                  <Text style={s.metaText}>💬 {post.commentsCount}</Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  hint: { color: '#9ca3af', fontSize: 14, textAlign: 'center' },
  header: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  back: { fontSize: 20, color: '#1d4ed8' },
  inputWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#f3f4f6', borderRadius: 12, paddingHorizontal: 10, height: 36 },
  searchIcon: { fontSize: 14, marginRight: 6 },
  input: { flex: 1, fontSize: 14, color: '#111827' },
  tabs: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: '#1d4ed8' },
  tabText: { fontSize: 14, color: '#6b7280', fontWeight: '500' },
  tabTextActive: { color: '#1d4ed8', fontWeight: '600' },
  personCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#e5e7eb' },
  personName: { fontSize: 14, fontWeight: '600', color: '#111827' },
  personHeadline: { fontSize: 12, color: '#6b7280', marginTop: 1 },
  viewLink: { color: '#1d4ed8', fontSize: 18 },
  postCard: { backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#e5e7eb' },
  postAuthorRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  ts: { fontSize: 11, color: '#9ca3af', marginTop: 1 },
  postContent: { fontSize: 14, color: '#1f2937', lineHeight: 20 },
  postMeta: { flexDirection: 'row', gap: 16, marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#f3f4f6' },
  metaText: { fontSize: 12, color: '#6b7280' },
});
