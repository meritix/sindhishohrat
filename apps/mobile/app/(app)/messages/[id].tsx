import { useEffect, useState, useRef, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../../src/contexts/AuthContext';
import { api } from '../../../src/lib/api';
import { io, Socket } from 'socket.io-client';
import type { MessageItem, ConversationItem } from '@ss/shared';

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

export default function ChatScreen() {
  const { id: conversationId } = useLocalSearchParams<{ id: string }>();
  const { user, accessToken } = useAuth();
  const router = useRouter();
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [conv, setConv] = useState<ConversationItem | null>(null);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [typingVisible, setTypingVisible] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flatRef = useRef<FlatList>(null);

  const loadMessages = useCallback(async () => {
    if (!conversationId) return;
    const [msgsR, convsR] = await Promise.all([
      api.get<{ data: { messages: MessageItem[]; nextCursor: string | null } }>(`/conversations/${conversationId}/messages`),
      api.get<{ data: ConversationItem[] }>('/conversations'),
    ]);
    setMessages([...msgsR.data.data.messages].reverse());
    setConv(convsR.data.data.find((c) => c.id === conversationId) ?? null);
    await api.post(`/conversations/${conversationId}/read`).catch(() => {});
  }, [conversationId]);

  useEffect(() => {
    loadMessages().finally(() => setLoading(false));
  }, [loadMessages]);

  useEffect(() => {
    if (!accessToken || !conversationId) return;

    const socket = io(`${API_URL}/chat`, {
      auth: { token: accessToken },
      transports: ['websocket'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('conversation:join', { conversationId });
    });

    socket.on('message:new', (msg: MessageItem) => {
      if (msg.conversationId === conversationId) {
        setMessages((prev) => [...prev, msg]);
        socket.emit('conversation:join', { conversationId }); // re-mark read
      }
    });

    socket.on('typing:start', (data: { userId: string }) => {
      if (data.userId !== user?.id) { setTypingVisible(true); }
    });

    socket.on('typing:stop', () => setTypingVisible(false));

    return () => {
      socket.emit('conversation:leave', { conversationId });
      socket.disconnect();
      socketRef.current = null;
    };
  }, [accessToken, conversationId, user?.id]);

  function handleTyping(text: string) {
    setDraft(text);
    socketRef.current?.emit('typing:start', { conversationId });
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socketRef.current?.emit('typing:stop', { conversationId });
    }, 2000);
  }

  function handleSend() {
    if (!draft.trim() || !conversationId) return;
    socketRef.current?.emit('message:send', { conversationId, content: draft.trim() });
    setDraft('');
    socketRef.current?.emit('typing:stop', { conversationId });
  }

  if (loading) return <View style={s.center}><ActivityIndicator color="#1d4ed8" /></View>;

  const otherUser = conv?.otherUser;
  const otherName = otherUser ? `${otherUser.firstName} ${otherUser.lastName}` : 'Chat';
  const otherInitials = otherName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 10 }}>
          <Text style={s.back}>←</Text>
        </TouchableOpacity>
        {otherUser?.avatarUrl
          ? <Image source={{ uri: otherUser.avatarUrl }} style={s.headerAvatar} />
          : <View style={s.headerAvatarPlaceholder}><Text style={s.headerAvatarText}>{otherInitials}</Text></View>
        }
        <TouchableOpacity onPress={() => router.push(`/(app)/profile/${otherUser?.id}`)}>
          <Text style={s.headerName}>{otherName}</Text>
          {otherUser?.headline ? <Text style={s.headerSub} numberOfLines={1}>{otherUser.headline}</Text> : null}
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatRef}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: 12, gap: 6 }}
        onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
        ListFooterComponent={typingVisible ? (
          <View style={[s.bubble, s.bubbleOther, { alignSelf: 'flex-start' }]}>
            <Text style={s.typingText}>typing…</Text>
          </View>
        ) : null}
        renderItem={({ item: msg }) => {
          const isMe = msg.sender.id === user?.id;
          return (
            <View style={[{ flexDirection: 'row', alignItems: 'flex-end' }, isMe ? { justifyContent: 'flex-end' } : { justifyContent: 'flex-start', gap: 6 }]}>
              {!isMe && (
                otherUser?.avatarUrl
                  ? <Image source={{ uri: otherUser.avatarUrl }} style={s.msgAvatar} />
                  : <View style={s.msgAvatarPlaceholder}><Text style={{ color: '#1d4ed8', fontSize: 10, fontWeight: 'bold' }}>{otherInitials}</Text></View>
              )}
              <View style={[s.bubble, isMe ? s.bubbleMe : s.bubbleOther]}>
                <Text style={[s.bubbleText, isMe && { color: '#fff' }]}>{msg.content}</Text>
                <Text style={[s.bubbleTs, isMe && { color: '#bfdbfe' }]}>{timeAgo(msg.createdAt)}</Text>
              </View>
            </View>
          );
        }}
      />

      {/* Compose */}
      <View style={s.compose}>
        <TextInput
          style={s.input}
          placeholder="Write a message…"
          placeholderTextColor="#9ca3af"
          value={draft}
          onChangeText={handleTyping}
          multiline
          maxLength={2000}
        />
        <TouchableOpacity style={[s.sendBtn, !draft.trim() && s.sendBtnDisabled]} onPress={handleSend} disabled={!draft.trim()}>
          <Text style={s.sendText}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  back: { fontSize: 22, color: '#1d4ed8', marginRight: 8 },
  headerAvatar: { width: 36, height: 36, borderRadius: 18, marginRight: 10 },
  headerAvatarPlaceholder: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#dbeafe', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  headerAvatarText: { color: '#1d4ed8', fontWeight: 'bold', fontSize: 13 },
  headerName: { fontSize: 15, fontWeight: '600', color: '#111827' },
  headerSub: { fontSize: 11, color: '#6b7280' },
  bubble: { maxWidth: '75%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8 },
  bubbleMe: { backgroundColor: '#1d4ed8', borderBottomRightRadius: 4, alignSelf: 'flex-end' },
  bubbleOther: { backgroundColor: '#e5e7eb', borderBottomLeftRadius: 4, alignSelf: 'flex-start' },
  bubbleText: { fontSize: 14, color: '#111827' },
  bubbleTs: { fontSize: 10, color: '#6b7280', marginTop: 2 },
  typingText: { fontSize: 12, color: '#6b7280' },
  msgAvatar: { width: 28, height: 28, borderRadius: 14 },
  msgAvatarPlaceholder: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#dbeafe', alignItems: 'center', justifyContent: 'center' },
  compose: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#e5e7eb', paddingBottom: Platform.OS === 'ios' ? 24 : 10 },
  input: { flex: 1, fontSize: 14, color: '#111827', maxHeight: 100, backgroundColor: '#f3f4f6', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  sendBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#1d4ed8', alignItems: 'center', justifyContent: 'center' },
  sendBtnDisabled: { opacity: 0.4 },
  sendText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
