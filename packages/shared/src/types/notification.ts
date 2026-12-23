import type { UserProfile } from './user';

export type NotificationType =
  | 'CONNECTION_REQUEST'
  | 'CONNECTION_ACCEPTED'
  | 'POST_LIKE'
  | 'POST_COMMENT';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  body: string;
  entityId: string | null;
  read: boolean;
  createdAt: string;
  actor: UserProfile;
}
