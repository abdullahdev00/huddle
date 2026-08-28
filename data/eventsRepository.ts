import { EventItem, EventFilter, Organizer } from '../types/event';
import mockEventsJson from './mockEvents.json';

const MOCK_ORGANIZERS: Organizer[] = [
  {
    id: 'org-1',
    name: 'Code for Pakistan',
    bio: 'Empowering civic innovation, open-source technology initiatives, and public sector digital transformation across Pakistan.',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    coverUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200',
    verified: true,
    location: 'Karachi & Islamabad, PK',
    followersCount: 14200,
    joinedDate: 'Jan 2022',
    socials: {
      linkedin: 'https://linkedin.com/company/codeforpakistan',
      youtube: 'https://youtube.com/@codeforpakistan',
      tiktok: 'https://tiktok.com/@codeforpakistan',
      reddit: 'https://reddit.com/r/codeforpakistan',
      x: 'https://x.com/codeforpakistan',
      website: 'https://codeforpakistan.org',
      github: 'https://github.com/codeforpakistan',
    },
  },
  {
    id: 'org-2',
    name: 'AI Pakistan Collective',
    bio: 'Pioneering artificial intelligence research, LLM fine-tuning workshops, and machine learning developer communities in Pakistan.',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    coverUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200',
    verified: true,
    location: 'Islamabad, PK',
    followersCount: 8900,
    joinedDate: 'Mar 2023',
    socials: {
      linkedin: 'https://linkedin.com/in/aipakistancollective',
      youtube: 'https://youtube.com/@aipakistan',
      tiktok: 'https://tiktok.com/@aipakistan',
      reddit: 'https://reddit.com/r/aipakistan',
      x: 'https://x.com/aipakistan',
      website: 'https://aipakistan.io',
    },
  },
  {
    id: 'org-3',
    name: 'Lahore Dev Community',
    bio: 'The largest grassroots software developer community in Punjab. Organizing monthly meetups, hackathons, and hands-on code labs.',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    coverUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200',
    verified: true,
    location: 'Lahore, PK',
    followersCount: 11500,
    joinedDate: 'Nov 2021',
    socials: {
      linkedin: 'https://linkedin.com/company/lahoredevs',
      youtube: 'https://youtube.com/@lahoredevs',
      x: 'https://x.com/lahoredevs',
      website: 'https://lahoredevs.org',
    },
  },
  {
    id: 'org-4',
    name: 'PakTech Angels',
    bio: 'Syndicate of startup founders and venture investors backing early-stage Pakistani technology pioneers.',
    avatarUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=150',
    coverUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200',
    verified: true,
    location: 'Karachi, PK',
    followersCount: 5600,
    joinedDate: 'Jun 2022',
    socials: {
      linkedin: 'https://linkedin.com/company/paktechangels',
      x: 'https://x.com/paktechangels',
      website: 'https://paktechangels.com',
    },
  },
];

// Seeded 120 rich events from mockEvents.json
const MOCK_EVENTS: EventItem[] = mockEventsJson as EventItem[];

class EventsRepository {
  private localEvents: EventItem[] = [...MOCK_EVENTS];

  /**
   * Fetch events with optional filtering
   */
  async getEvents(filter?: EventFilter): Promise<EventItem[]> {
    let result = [...this.localEvents];

    if (filter?.category && filter.category !== 'all') {
      result = result.filter((item) => item.category === filter.category);
    }

    if (
      filter?.city &&
      filter.city.toLowerCase() !== 'all' &&
      filter.city.toLowerCase() !== 'all cities'
    ) {
      result = result.filter(
        (item) => item.location.city.toLowerCase() === filter.city?.toLowerCase()
      );
    }

    if (filter?.searchQuery) {
      const q = filter.searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.location.venueName.toLowerCase().includes(q) ||
          item.location.city.toLowerCase().includes(q)
      );
    }

    return result;
  }

  /**
   * Get single event details
   */
  async getEventById(id: string): Promise<EventItem | null> {
    const item = this.localEvents.find((e) => e.id === id);
    return item || null;
  }

  /**
   * Get events by organizer ID
   */
  async getEventsByOrganizer(organizerId: string): Promise<EventItem[]> {
    return this.localEvents.filter((e) => e.organizerId === organizerId);
  }

  /**
   * Get organizer profile
   */
  async getOrganizerById(id: string): Promise<Organizer | null> {
    const org = MOCK_ORGANIZERS.find((o) => o.id === id);
    if (org) return org;

    // Fallback dynamic organizer
    const sampleEvent = this.localEvents.find((e) => e.organizerId === id);
    if (sampleEvent) {
      return {
        id,
        name: sampleEvent.organizerName,
        bio: `${sampleEvent.organizerName} organizes tech community meetups, workshops, and developer conferences across Pakistan.`,
        avatarUrl: sampleEvent.organizerAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        coverUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200',
        verified: sampleEvent.organizerVerified,
        location: sampleEvent.location.city + ', PK',
        followersCount: 3400,
        joinedDate: 'Feb 2023',
        socials: {
          website: `https://${id}.org`,
          linkedin: `https://linkedin.com/company/${id}`,
        },
      };
    }
    return null;
  }

  /**
   * Create new event locally
   */
  async createEvent(eventData: Omit<EventItem, 'id' | 'createdAt' | 'status' | 'rsvpCount' | 'attendeeIds'>): Promise<EventItem> {
    const newEvent: EventItem = {
      ...eventData,
      id: `evt-${Date.now()}`,
      status: 'approved',
      rsvpCount: 1,
      attendeeIds: ['current-user-id'],
      createdAt: new Date().toISOString(),
    };

    this.localEvents.unshift(newEvent);
    return newEvent;
  }

  /**
   * Toggle RSVP status for user
   */
  async toggleRsvp(eventId: string, userId: string = 'current-user-id') {
    const idx = this.localEvents.findIndex((e) => e.id === eventId);
    if (idx === -1) {
      throw new Error('Event not found');
    }

    const event = this.localEvents[idx];
    const isAttending = event.attendeeIds.includes(userId);

    let updatedAttendeeIds: string[];
    if (isAttending) {
      updatedAttendeeIds = event.attendeeIds.filter((id) => id !== userId);
    } else {
      updatedAttendeeIds = [...event.attendeeIds, userId];
    }

    const updatedEvent: EventItem = {
      ...event,
      attendeeIds: updatedAttendeeIds,
      rsvpCount: updatedAttendeeIds.length,
    };

    this.localEvents[idx] = updatedEvent;
    const nowAttending = !isAttending;
    return {
      success: true,
      isRSVPed: nowAttending,
      count: updatedEvent.rsvpCount,
      rsvpCount: updatedEvent.rsvpCount,
      isAttending: nowAttending,
    };
  }

  /**
   * Alias method toggleRSVP
   */
  async toggleRSVP(eventId: string, userId: string = 'current-user-id') {
    return this.toggleRsvp(eventId, userId);
  }
}

export const eventsRepository = new EventsRepository();
