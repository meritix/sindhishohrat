export interface EventOrganizer {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  headline: string | null;
}

export interface EventAttendeeUser {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  headline: string | null;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  date: string;
  endDate: string | null;
  location: string;
  isOnline: boolean;
  eventUrl: string | null;
  coverImageUrl: string | null;
  category: string | null;
  maxAttendees: number | null;
  isActive: boolean;
  createdAt: string;
  organizer: EventOrganizer;
  attendeeCount: number;
  isRegistered: boolean;
}

export interface EventDetail extends EventItem {
  attendees: { user: EventAttendeeUser }[];
}

export const EVENT_CATEGORIES = [
  'Conference', 'Workshop', 'Meetup', 'Webinar', 'Cultural',
  'Education', 'Community', 'Sports', 'Religious', 'Other',
];

export const EVENT_CATEGORY_EMOJI: Record<string, string> = {
  Conference: '🎙️', Workshop: '🛠️', Meetup: '🤝', Webinar: '💻',
  Cultural: '🎭', Education: '🎓', Community: '👥', Sports: '⚽',
  Religious: '🕌', Other: '📅',
};
