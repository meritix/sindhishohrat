import { useState, useEffect, useRef, FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { messagesApi } from '../lib/messagesApi';
import { getSocket } from '../lib/socket';
import { Layout } from '../components/Layout';
import { Avatar } from '../components/Avatar';
import { SendIcon } from '../components/Icons';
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

export function MessagesPage() {
  const { user, accessToken } = useAuth();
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

  useEffect(() => {
    if (!activeConvId) { setMessages([]); return; }
    messagesApi.getMessages(activeConvId).then((r) => setMessages([...r.messages].reverse()));
    messagesApi.markRead(activeConvId);
    qc.invalidateQueries({ queryKey: ['conversations'] });
  }, [activeConvId, qc]);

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
      if (data.conversationId === activeConvId && data.userId !== user?.id)
        setTypingUsers((s) => new Set(s).add(data.userId));
    });
    socket.on('typing:stop', (data: { userId: string; conversationId: string }) => {
      if (data.conversationId === activeConvId)
        setTypingUsers((s) => { const n = new Set(s); n.delete(data.userId); return n; });
    });
    return () => { socket.off('message:new'); socket.off('typing:start'); socket.off('typing:stop'); };
  }, [accessToken, activeConvId, user?.id, qc]);

  useEffect(() => {
    if (!accessToken || !activeConvId) return;
    const socket = getSocket(accessToken);
    socket.emit('conversation:join', { conversationId: activeConvId });
    return () => { socket.emit('conversation:leave', { conversationId: activeConvId }); };
  }, [accessToken, activeConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function handleTyping() {
    if (!accessToken || !activeConvId) return;
    const socket = getSocket(accessToken);
    socket.emit('typing:start', { conversationId: activeConvId });
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket.emit('typing:stop', { conversationId: activeConvId }), 2000);
  }

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!draft.trim() || !activeConvId || sending) return;
    setSending(true);
    const content = draft.trim();
    setDraft('');
    try {
      getSocket(accessToken!).emit('message:send', { conversationId: activeConvId, content });
    } finally {
      setSending(false);
    }
  }

  return (
    <Layout>
      <div
        className="max-w-screen-xl mx-auto px-4 py-5 flex gap-5"
        style={{ height: 'calc(100vh - 56px)' }}
      >
        {/* Conversation list */}
        <aside className="w-80 card flex flex-col overflow-hidden shrink-0">
          <div className="px-4 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-900">Messaging</h2>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
            {conversations.length === 0 && (
              <div className="p-8 text-center">
                <p className="text-sm text-slate-400">No conversations yet.</p>
                <p className="text-xs text-slate-400 mt-1">Visit a profile to start chatting.</p>
              </div>
            )}
            {conversations.map((conv: ConversationItem) => {
              const name = `${conv.otherUser.firstName} ${conv.otherUser.lastName}`;
              const isActive = conv.id === activeConvId;
              return (
                <button
                  key={conv.id}
                  onClick={() => setSearchParams({ conv: conv.id })}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors ${isActive ? 'bg-blue-50 border-l-2 border-blue-700' : 'hover:bg-slate-50'}`}
                >
                  <Avatar url={conv.otherUser.avatarUrl} name={name} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm font-semibold truncate ${isActive ? 'text-blue-700' : 'text-slate-900'}`}>{name}</span>
                      {conv.unreadCount > 0 && (
                        <span className="bg-blue-700 text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shrink-0">{conv.unreadCount}</span>
                      )}
                    </div>
                    {conv.lastMessage && (
                      <p className="text-xs text-slate-400 truncate mt-0.5">{conv.lastMessage.content}</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Chat window */}
        <div className="flex-1 card flex flex-col overflow-hidden">
          {!activeConvId ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-3">
              <div className="w-16 h-16 rounded-2xl gradient-brand flex items-center justify-center">
                <SendIcon className="w-7 h-7 text-white" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-slate-900">Your messages</p>
                <p className="text-sm text-slate-400 mt-1">Select a conversation or start a new one from a profile</p>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
              {activeConv && (
                <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-3">
                  <Avatar url={activeConv.otherUser.avatarUrl} name={`${activeConv.otherUser.firstName} ${activeConv.otherUser.lastName}`} size="md" />
                  <div>
                    <Link to={`/profile/${activeConv.otherUser.id}`} className="font-bold text-sm text-slate-900 hover:text-blue-700 hover:underline">
                      {activeConv.otherUser.firstName} {activeConv.otherUser.lastName}
                    </Link>
                    {activeConv.otherUser.headline && <p className="text-xs text-slate-400">{activeConv.otherUser.headline}</p>}
                  </div>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3">
                {messages.map((msg) => {
                  const isMe = msg.sender.id === user?.id;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} gap-2`}>
                      {!isMe && (
                        <Avatar url={msg.sender.avatarUrl} name={`${msg.sender.firstName} ${msg.sender.lastName}`} size="sm" className="self-end" />
                      )}
                      <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm shadow-sm ${isMe ? 'gradient-brand text-white rounded-br-sm' : 'bg-slate-100 text-slate-800 rounded-bl-sm'}`}>
                        <p className="leading-relaxed">{msg.content}</p>
                        <p className={`text-[11px] mt-1 ${isMe ? 'text-blue-100' : 'text-slate-400'}`}>{timeAgo(msg.createdAt)}</p>
                      </div>
                    </div>
                  );
                })}
                {typingUsers.size > 0 && (
                  <div className="flex justify-start gap-2">
                    <div className="bg-slate-100 text-slate-500 text-xs rounded-2xl rounded-bl-sm px-4 py-2.5">
                      <span className="inline-flex gap-1">
                        <span className="animate-bounce">•</span>
                        <span className="animate-bounce [animation-delay:0.1s]">•</span>
                        <span className="animate-bounce [animation-delay:0.2s]">•</span>
                      </span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Compose */}
              <form onSubmit={handleSend} className="px-4 py-3.5 border-t border-slate-100 flex gap-3 items-center">
                <input
                  className="flex-1 input-field !rounded-full"
                  placeholder="Write a message…"
                  value={draft}
                  onChange={(e) => { setDraft(e.target.value); handleTyping(); }}
                  maxLength={2000}
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sending}
                  className="gradient-brand text-white w-10 h-10 rounded-full flex items-center justify-center hover:opacity-90 disabled:opacity-50 transition-opacity shrink-0"
                >
                  <SendIcon className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
