export type UserRole = 'attendee' | 'organizer' | 'admin';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  verified: boolean;
  city?: string;
  savedEvents: string[];
  verificationDocs?: string[];
  createdAt: string;
}

export interface OrganizerProfile extends UserProfile {
  businessName: string;
  pastEventsCount: number;
  rating: number;
}
