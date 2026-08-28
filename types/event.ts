export type CategoryId = 
  | 'all'
  | 'hackathon'
  | 'events'
  | 'gathering'
  | 'meetup'
  | 'workshop'
  | 'tech_talk';

export interface Category {
  id: CategoryId;
  label: string;
  icon: string;
}

export interface LocationData {
  address: string;
  city: string;
  lat: number;
  lng: number;
  venueName: string;
}

export type EventStatus = 'pending' | 'approved' | 'rejected' | 'live' | 'past';

export type EventMode = 'in_person' | 'online' | 'hybrid';

export type CurrencyCode = 'PKR' | 'USD' | 'EUR' | 'GBP';

export interface EventItem {
  id: string;
  title: string;
  tagline?: string;
  description: string;
  category: CategoryId;
  eventMode?: EventMode;
  location: LocationData;
  startTime: string; // ISO date string
  endTime: string;
  organizerId: string;
  organizerName: string;
  organizerAvatar?: string;
  organizerVerified: boolean;
  status: EventStatus;
  imageUrl: string;
  rsvpCount: number;
  isFeatured?: boolean;
  attendeeIds: string[];
  requirements?: string[];
  isFree?: boolean;
  price?: number;
  currency?: CurrencyCode;
  capacity?: number;
  isLimitedCapacity?: boolean;
  registrationUrl?: string;
  contactEmail?: string;
  createdAt: string;
}

export interface SocialLinks {
  linkedin?: string;
  youtube?: string;
  tiktok?: string;
  reddit?: string;
  x?: string;
  website?: string;
  github?: string;
}

export interface Organizer {
  id: string;
  name: string;
  bio: string;
  avatarUrl: string;
  coverUrl?: string;
  verified: boolean;
  location?: string;
  socials: SocialLinks;
  followersCount: number;
  joinedDate: string;
}

export interface EventFilter {
  category?: CategoryId;
  city?: string;
  searchQuery?: string;
}

