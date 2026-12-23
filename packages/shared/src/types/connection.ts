import type { UserProfile } from './user';

export type ConnectionStatus = 'PENDING' | 'ACCEPTED';

export interface ConnectionItem {
  id: string;
  status: ConnectionStatus;
  createdAt: string;
  user: UserProfile;
}

export interface ConnectionStatusResult {
  status: ConnectionStatus | 'NONE';
  connectionId: string | null;
  isSender: boolean;
}
