import type { UserProfile } from './user';

export interface MessageItem {
  id: string;
  content: string;
  createdAt: string;
  sender: UserProfile;
  conversationId: string;
}

export interface ConversationItem {
  id: string;
  createdAt: string;
  updatedAt: string;
  otherUser: UserProfile;
  lastMessage: MessageItem | null;
  unreadCount: number;
}

export interface ConversationMessagesResponse {
  messages: MessageItem[];
  nextCursor: string | null;
}

// Socket.IO event payloads
export interface SendMessagePayload {
  conversationId: string;
  content: string;
}

export interface TypingPayload {
  conversationId: string;
}
