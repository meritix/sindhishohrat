import { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, Image, Alert, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';
import { api } from '../../src/lib/api';
import type { PostItem, FeedResponse } from '@ss/shared';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

function MobilePostCard({ post, meId, onLikeToggle }: { post: PostItem; meId: string | undefined; onLikeToggle: (p: PostItem) => void }) {
  const [liked, setLiked] = useState(post.likedByMe);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const router = useRouter();
  const authorName = `${post.author.firstName} ${post.author.lastName}`;
  const initials = authorName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  async function toggleLike() {
    const next = !liked;
    setLiked(next);
    setLikesCount((c) => c + (next ? 1 : -1));
    try {
      const r = await api.post<{ data: { liked: boolean; likesCount: number } }>(`/posts/${post.id}/like`);
      setLiked(r.data.data.liked);
      setLikesCount(r.data.data.likesCount);
    } catch { setLiked(post.likedByMe); setLikesCount(post.likesCount); }
  }

  return (
    <View style={s.card}>
      <TouchableOpacity style={s.authorRow} onPress={() => router.push(`/(app)/profile/${post.author.id}`)}>
        {post.author.avatarUrl
          ? <Image source={{ uri: post.author.avatarUrl }} style={s.avatar} />
          : <View style={s.avatarPlaceholder}><Text style={s.avatarInitials}>{initials}</Text></View>
        }
        <View style={{ flex: 1 }}>
          <Text style={s.authorName}>{authorName}</Text>
          {post.author.headline ? <Text style={s.authorHeadline} numberOfLines={1}>{post.author.headline}</Text> : null}
        </View>
        <Text style={s.timestamp}>{timeAgo(post.createdAt)}</Text>
      </TouchableOpacity>
      <Text style={s.content}>{post.content}</Text>
      <View style={s.actions}>
        <TouchableOpacity style={s.actionBtn} onPress={toggleLike}>
          <Text style={[s.actionText, liked && s.actionLiked]}>👍 {likesCount > 0 ? likesCount : ''} Like{likesCount !== 1 ? 's' : ''}</Text>
        </TouchableOpacity>
        <View style={s.actionBtn}>
          <Text style={s.actionText}>💬 {post.commentsCount > 0 ? post.commentsCount : ''} Comment{post.commentsCount !== 1 ? 's' : ''}</Text>
        </View>
      </View>
    </View>
  );
}

export default function FeedScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [draft, setDraft] = useState('');
  const [posting, setPosting] = useState(false);

  const loadFeed = useCallback(async (cursor?: string) => {
    try {
      const r = await api.get<{ data: FeedResponse }>(`/posts/feed${cursor ? `?cursor=${cursor}` : ''}`);
      const { posts: newPosts, nextCursor: nc } = r.data.data;
      setPosts((prev) => cursor ? [...prev, ...newPosts] : newPosts);
      setNextCursor(nc);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { loadFeed().finally(() => setLoading(false)); }, [loadFeed]);

  async function handleRefresh() {
    setRefreshing(true);
    await loadFeed();
    setRefreshing(false);
  }

  async function handlePost() {
    if (!draft.trim()) return;
    setPosting(true);
    try {
      await api.post('/posts', { content: draft.trim() });
      setDraft('');
      await loadFeed();
    } catch { Alert.alert('Error', 'Failed to post'); }
    finally { setPosting(false); }
  }

  async function handleLogout() { await logout(); router.replace('/(auth)/login'); }

  if (loading) return <View style={s.center}><ActivityIndicator color="#1d4ed8" /></View>;

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.logo}>Sindhishohrat</Text>
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <TouchableOpacity onPress={() => router.push('/(app)/search')}>
            <Text style={s.navBtn}>🔍</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(app)/connections')}>
            <Text style={s.navBtn}>Connections</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(app)/messages')}>
            <Text style={s.navBtn}>Messages</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(app)/notifications')}>
            <Text style={s.navBtn}>🔔</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push(`/(app)/profile/${user?.id}`)}>
            <Text style={s.navBtn}>Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout}>
            <Text style={s.navBtn}>Sign out</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={posts}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: 12, gap: 10 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#1d4ed8" />}
        ListHeaderComponent={
          <View style={s.createBox}>
            <TextInput
              style={s.createInput}
              placeholder="Share something with your network…"
              placeholderTextColor="#9ca3af"
              multiline
              value={draft}
              onChangeText={setDraft}
              maxLength={3000}
            />
            <TouchableOpacity style={[s.postBtn, (!draft.trim() || posting) && s.postBtnDisabled]} onPress={handlePost} disabled={!draft.trim() || posting}>
              <Text style={s.postBtnText}>{posting ? 'Posting…' : 'Post'}</Text>
            </TouchableOpacity>
          </View>
        }
        ListEmptyComponent={<View style={s.empty}><Text style={s.emptyText}>Nothing here yet — connect with people or write the first post!</Text></View>}
        ListFooterComponent={nextCursor ? (
          <TouchableOpacity style={s.loadMore} onPress={() => loadFeed(nextCursor)}>
            <Text style={s.loadMoreText}>Show more</Text>
          </TouchableOpacity>
        ) : null}
        renderItem={({ item }) => <MobilePostCard post={item} meId={user?.id} onLikeToggle={() => {}} />}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  logo: { fontSize: 17, fontWeight: 'bold', color: '#1d4ed8' },
  navBtn: { fontSize: 13, color: '#6b7280' },
  createBox: { backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 10 },
  createInput: { fontSize: 14, color: '#111827', minHeight: 60, textAlignVertical: 'top', marginBottom: 8 },
  postBtn: { backgroundColor: '#1d4ed8', borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  postBtnDisabled: { opacity: 0.5 },
  postBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#e5e7eb' },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20 },
  avatarPlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#dbeafe', alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { color: '#1d4ed8', fontWeight: 'bold', fontSize: 14 },
  authorName: { fontSize: 13, fontWeight: '600', color: '#111827' },
  authorHeadline: { fontSize: 11, color: '#6b7280' },
  timestamp: { fontSize: 11, color: '#9ca3af' },
  content: { fontSize: 14, color: '#1f2937', lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 16, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f3f4f6' },
  actionBtn: { flexDirection: 'row', alignItems: 'center' },
  actionText: { fontSize: 13, color: '#6b7280' },
  actionLiked: { color: '#1d4ed8', fontWeight: '600' },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { color: '#9ca3af', textAlign: 'center', fontSize: 14 },
  loadMore: { alignItems: 'center', paddingVertical: 16 },
  loadMoreText: { color: '#1d4ed8', fontSize: 14 },
});
