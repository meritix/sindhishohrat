export type GroupType = 'VILLAGE' | 'EXAM' | 'CITY' | 'PROFESSION' | 'GENERAL';
export type GroupMemberRole = 'ADMIN' | 'MEMBER';

export interface GroupCreator { id: string; firstName: string; lastName: string; }

export interface GroupItem {
  id: string;
  name: string;
  description: string | null;
  type: GroupType;
  coverUrl: string | null;
  isPrivate: boolean;
  memberCount: number;
  postCount: number;
  createdAt: string;
  createdBy: GroupCreator;
  role?: GroupMemberRole;
}

export interface GroupMemberItem {
  userId: string;
  role: GroupMemberRole;
  joinedAt: string;
  user: { id: string; firstName: string; lastName: string; avatarUrl: string | null; headline: string | null };
}

export interface GroupDetail extends GroupItem {
  members: GroupMemberItem[];
  isMember: boolean;
}

export interface GroupPostItem {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; firstName: string; lastName: string; avatarUrl: string | null; headline: string | null };
}

export const GROUP_TYPE_LABELS: Record<GroupType, string> = {
  VILLAGE: 'Village', EXAM: 'Exam Prep', CITY: 'City', PROFESSION: 'Profession', GENERAL: 'General',
};

export const GROUP_TYPE_EMOJI: Record<GroupType, string> = {
  VILLAGE: '🏘️', EXAM: '📚', CITY: '🏙️', PROFESSION: '💼', GENERAL: '👥',
};
