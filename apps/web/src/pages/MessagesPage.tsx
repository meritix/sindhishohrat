import { useState, useEffect, useRef, FormEvent } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { messagesApi } from '../lib/messagesApi';
import { getSocket } from '../lib/socket';
import type { ConversationItem, MessageItem } from '@ss/shared';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

function Avatar({ url, name, size = 10 }: { url: string | null; name: string; size?: number }) {
  const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  if (url) return <img src={url} alt={name} className={`w-${size} h-${size} rounded-full object-cover shrink-0`} />;
  return (
    <div className={`w-${size} h-${size} rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0`}>
      {initials}
    </div>
  );
}

export function MessagesPage() {
  const { user, accessToken } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeConvId = searchParams.get('conv');
  const qc = useQueryClient();

  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => messagesApi.list(),
    refetchInterval: 30000,
  });

  const activeConv = conversations.find((c) => c.id === activeConvId);

  // Load messages when conversation changes
  useEffect(() => {
    if (!activeConvId) { setMessages([]); return; }
    messagesApi.getMessages(activeConvId).then((r) => {
      setMessages([...r.messages].reverse());
    });
    messagesApi.markRead(activeConvId);
    // Invalidate conversations to reset unread badge
    qc.invalidateQueries({ queryKey: ['conversations'] });
  }, [activeConvId, qc]);

  // Socket.IO
  useEffect(() => {
    if (!accessToken) return;
    const socket = getSocket(accessToken);

    socket.on('message:new', (msg: MessageItem) => {
      if (msg.conversationId === activeConvId) {
        setMessages((prev) => [...prev, msg]);
        messagesApi.markRead(msg.conversationId);
      }
      qc.invalidateQueries({ queryKey: ['conversations'] });
    });

    socket.on('typing:start', (data: { userId: string; conversationId: string }) => {
      if (data.conversationId === activeConvId && data.userId !== user?.id) {
        setTypingUsers((s) => new Set(s).add(data.userId));
      }
    });

    socket.on('typing:stop', (data: { userId: string; conversationId: string }) => {
      if (data.conversationId === activeConvId) {
        setTypingUsers((s) => { const n = new Set(s); n.delete(data.userId); return n; });
      }
    });

    return () => {
      socket.off('message:new');
      socket.off('typing:start');
      socket.off('typing:stop');
    };
  }, [accessToken, activeConvId, user?.id, qc]);

  // Join/leave conversation room
  useEffect(() => {
    if (!accessToken || !activeConvId) return;
    const socket = getSocket(accessToken);
    socket.emit('conversation:join', { conversationId: activeConvId });
    return () => { socket.emit('conversation:leave', { conversationId: activeConvId }); };
  }, [accessToken, activeConvId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function handleTyping() {
    if (!accessToken || !activeConvId) return;
    const socket = getSocket(accessToken);
    socket.emit('typing:start', { conversationId: activeConvId });
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socket.emit('typing:stop', { conversationId: activeConvId });
    }, 2000);
  }

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!draft.trim() || !activeConvId || sending) return;
    setSending(true);
    const content = draft.trim();
    setDraft('');
    try {
      const socket = getSocket(accessToken!);
      socket.emit('message:send', { conversationId: activeConvId, content });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-10">
        <span className="text-lg font-bold text-blue-700">Messages</span>
        <div className="flex items-center gap-4">
          <Link to="/feed" className="text-sm text-gray-500 hover:text-gray-800">Feed</Link>
          <Link to="/connections" className="text-sm text-gray-500 hover:text-gray-800">Connections</Link>
          <Link to={`/profile/${user?.id}`} className="text-sm text-gray-600 hover:underline">
            {user ? `${user.firstName} ${user.lastName}` : ''}
          </Link>
        </div>
      </header>

      <div className="flex flex-1 max-w-5xl mx-auto w-full py-6 px-4 gap-4" style={{ height: 'calc(100vh - 56px)' }}>
        {/* Conversation list */}
        <aside className="w-72 bg-white rounded-2xl border border-gray-200 flex flex-col overflow-hidden shrink-0">
          <div className="px-4 py-3 border-b border-gray-100 font-semibold text-sm text-gray-700">Conversations</div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-8">No conversations yet.<br />Start one from a profile.</p>
            )}
            {conversations.map((conv: ConversationItem) => {
              const name = `${conv.otherUser.firstName} ${conv.otherUser.lastName}`;
              const isActive = conv.id === activeConvId;
              return (
                <button
                  key={conv.id}
                  onClick={() => setSearchParams({ conv: conv.id })}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 ${isActive ? 'bg-blue-50' : ''}`}
                >
                  <Avatar url={conv.otherUser.avatarUrl} name={name} size={9} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-medium truncate ${isActive ? 'text-blue-700' : 'text-gray-900'}`}>{name}</span>
                      {conv.unreadCount > 0 && (
                        <span className="ml-2 bg-blue-700 text-white text-xs rounded-full px-1.5 py-0.5 shrink-0">{conv.unreadCount}</span>
                      )}
                    </div>
                    {conv.lastMessage && (
                      <p className="text-xs text-gray-400 truncate">{conv.lastMessage.content}</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Chat window */}
        <div className="flex-1 bg-white rounded-2xl border border-gray-200 flex flex-col overflow-hidden">
          {!activeConvId ? (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
              Select a conversation to start chatting
            </div>
          ) : (
            <>
              {/* Header */}
              {activeConv && (
                <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-3">
                  <Avatar url={activeConv.otherUser.avatarUrl} name={`${activeConv.otherUser.firstName} ${activeConv.otherUser.lastName}`} size={8} />
                  <div>
                    <Link to={`/profile/${activeConv.otherUser.id}`} className="font-semibold text-sm text-gray-900 hover:underline">
                      {activeConv.otherUser.firstName} {activeConv.otherUser.lastName}
                    </Link>
                    {activeConv.otherUser.headline && <p className="text-xs text-gray-400">{activeConv.otherUser.headline}</p>}
                  </div>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
                {messages.map((msg) => {
                  const isMe = msg.sender.id === user?.id;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      {!isMe && (
                        <div className="mr-2 self-end">
                          <Avatar url={msg.sender.avatarUrl} name={`${msg.sender.firstName} ${msg.sender.lastName}`} size={7} />
                        </div>
                      )}
                      <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl text-sm ${isMe ? 'bg-blue-700 text-white rounded-br-sm' : 'bg-gray-100 text-gray-800 rounded-bl-sm'}`}>
                        <p>{msg.content}</p>
                        <p className={`text-xs mt-0.5 ${isMe ? 'text-blue-200' : 'text-gray-400'}`}>{timeAgo(msg.createdAt)}</p>
                      </div>
                    </div>
                  );
                })}
                {typingUsers.size > 0 && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 text-gray-500 text-xs rounded-2xl px-4 py-2">typing…</div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Compose */}
              <form onSubmit={handleSend} className="px-4 py-3 border-t border-gray-100 flex gap-2 items-center">
                <input
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Write a message…"
                  value={draft}
                  onChange={(e) => { setDraft(e.target.value); handleTyping(); }}
                  maxLength={2000}
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sending}
                  className="bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
                >
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
