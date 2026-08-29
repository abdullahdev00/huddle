import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { db } from './firebase';
import { encryptionService } from '../services/encryptionService';
import { EventItem, EventFilter, Organizer } from '../types/event';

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

class EventsRepository {
  private localEvents: EventItem[] = [];

  /**
   * Helper: Decrypt event fields if encrypted
   */
  private decryptEventDoc(data: any): EventItem {
    if (!data) return data;
    const isEncrypted = data._encrypted || data.description?.startsWith('__ENC__:');

    if (!isEncrypted) return data as EventItem;

    return {
      ...data,
      description: encryptionService.decryptString(data.description),
      registrationUrl: data.registrationUrl ? encryptionService.decryptString(data.registrationUrl) : undefined,
      contactEmail: data.contactEmail ? encryptionService.decryptString(data.contactEmail) : undefined,
      location: data.location
        ? {
            ...data.location,
            address: encryptionService.decryptString(data.location.address),
            venueName: encryptionService.decryptString(data.location.venueName),
          }
        : data.location,
    } as EventItem;
  }

  /**
   * Fetch live events directly from Firestore 'events' collection
   */
  async getEvents(filter?: EventFilter): Promise<EventItem[]> {
    let firestoreEvents: EventItem[] = [];

    try {
      const snap = await getDocs(collection(db, 'events'));
      firestoreEvents = snap.docs.map((docSnap) => {
        const raw = docSnap.data();
        return this.decryptEventDoc({ ...raw, id: docSnap.id });
      });
    } catch (err) {
      console.warn('Could not fetch events from Firestore:', err);
    }

    // Merge Firestore events and local events without duplicates
    const firestoreIds = new Set(firestoreEvents.map((e) => e.id));
    const combined = [...firestoreEvents, ...this.localEvents.filter((e) => !firestoreIds.has(e.id))];

    let result = combined;

    if (filter?.category && filter.category !== 'all') {
      result = result.filter((item) => item.category === filter.category);
    }

    if (
      filter?.city &&
      filter.city.toLowerCase() !== 'all' &&
      filter.city.toLowerCase() !== 'all cities'
    ) {
      result = result.filter(
        (item) => item.location?.city?.toLowerCase() === filter.city?.toLowerCase()
      );
    }

    if (filter?.searchQuery) {
      const q = filter.searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.title?.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q) ||
          item.location?.venueName?.toLowerCase().includes(q) ||
          item.location?.city?.toLowerCase().includes(q)
      );
    }

    return result;
  }

  /**
   * Get single event details from Firestore
   */
  async getEventById(id: string): Promise<EventItem | null> {
    try {
      const docRef = doc(db, 'events', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return this.decryptEventDoc({ ...snap.data(), id: snap.id });
      }
    } catch (err) {
      console.warn('Failed to fetch event from Firestore:', err);
    }

    const item = this.localEvents.find((e) => e.id === id);
    return item || null;
  }

  /**
   * Get events by organizer ID
   */
  async getEventsByOrganizer(organizerId: string): Promise<EventItem[]> {
    const all = await this.getEvents();
    return all.filter((e) => e.organizerId === organizerId);
  }

  /**
   * Get organizer profile
   */
  async getOrganizerById(id: string): Promise<Organizer | null> {
    const org = MOCK_ORGANIZERS.find((o) => o.id === id);
    if (org) return org;

    // Fallback dynamic organizer
    const sampleEvent = (await this.getEvents()).find((e) => e.organizerId === id);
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
   * Create new event in Firestore (Encrypted if EXPO_PUBLIC_ENCRYPT_FIRESTORE="true" in .env)
   */
  async createEvent(eventData: Omit<EventItem, 'id' | 'createdAt' | 'status' | 'rsvpCount' | 'attendeeIds'>): Promise<EventItem> {
    const eventRef = doc(collection(db, 'events'));
    const eventId = eventRef.id;

    const newEvent: EventItem = {
      ...eventData,
      id: eventId,
      status: 'approved',
      rsvpCount: 1,
      attendeeIds: [eventData.organizerId || 'current-user-id'],
      createdAt: new Date().toISOString(),
    };

    // Check if encryption is enabled in .env
    const isEncrypted = encryptionService.isEncryptionEnabled();

    const payloadToSave: any = {
      ...newEvent,
      description: isEncrypted ? encryptionService.encryptString(newEvent.description) : newEvent.description,
      registrationUrl: isEncrypted && newEvent.registrationUrl ? encryptionService.encryptString(newEvent.registrationUrl) : newEvent.registrationUrl,
      contactEmail: isEncrypted && newEvent.contactEmail ? encryptionService.encryptString(newEvent.contactEmail) : newEvent.contactEmail,
      location: {
        ...newEvent.location,
        address: isEncrypted ? encryptionService.encryptString(newEvent.location.address) : newEvent.location.address,
        venueName: isEncrypted ? encryptionService.encryptString(newEvent.location.venueName) : newEvent.location.venueName,
      },
      _encrypted: isEncrypted,
    };

    // Clean payload to strip out undefined values for Firestore compatibility
    const cleanPayload: Record<string, any> = {};
    Object.keys(payloadToSave).forEach((key) => {
      if (payloadToSave[key] !== undefined) {
        cleanPayload[key] = payloadToSave[key];
      }
    });

    try {
      await setDoc(eventRef, cleanPayload);
      console.log(`Event ${eventId} successfully saved to Firestore (Encrypted: ${isEncrypted})`);
    } catch (err: any) {
      console.error('Failed to save event to Firestore:', err);
      throw err;
    }

    this.localEvents.unshift(newEvent);
    return newEvent;
  }

  /**
   * Toggle RSVP status for user in Firestore
   */
  async toggleRsvp(eventId: string, userId: string = 'current-user-id') {
    const events = await this.getEvents();
    const event = events.find((e) => e.id === eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    const isAttending = event.attendeeIds.includes(userId);
    let updatedAttendeeIds: string[];

    if (isAttending) {
      updatedAttendeeIds = event.attendeeIds.filter((id) => id !== userId);
    } else {
      updatedAttendeeIds = [...event.attendeeIds, userId];
    }

    const newCount = updatedAttendeeIds.length;

    // Update in Firestore
    try {
      const docRef = doc(db, 'events', eventId);
      await updateDoc(docRef, {
        attendeeIds: updatedAttendeeIds,
        rsvpCount: newCount,
      });
    } catch (err) {
      console.warn('Failed to update RSVP in Firestore:', err);
    }

    // Update local cache
    const idx = this.localEvents.findIndex((e) => e.id === eventId);
    if (idx !== -1) {
      this.localEvents[idx] = {
        ...this.localEvents[idx],
        attendeeIds: updatedAttendeeIds,
        rsvpCount: newCount,
      };
    }

    const nowAttending = !isAttending;

    // Create or Delete dedicated document in 'rsvps' Firestore collection
    try {
      const rsvpDocId = `${userId}_${eventId}`;
      const rsvpRef = doc(db, 'rsvps', rsvpDocId);

      if (nowAttending) {
        await setDoc(rsvpRef, {
          id: rsvpDocId,
          eventId,
          userId,
          eventTitle: event.title,
          eventCity: event.location?.city || '',
          createdAt: new Date().toISOString(),
        });
      } else {
        await deleteDoc(rsvpRef);
      }
    } catch (err) {
      console.warn('Failed to update rsvps collection in Firestore:', err);
    }

    return {
      success: true,
      isRSVPed: nowAttending,
      count: newCount,
      rsvpCount: newCount,
      isAttending: nowAttending,
    };
  }

  /**
   * Alias method toggleRSVP
   */
  async toggleRSVP(eventId: string, userId: string = 'current-user-id') {
    return this.toggleRsvp(eventId, userId);
  }

  /**
   * Toggle Save / Bookmark status for an event in 'saved_events' collection
   */
  async toggleSaveEvent(eventId: string, userId: string): Promise<boolean> {
    if (!eventId || !userId) return false;
    const saveDocId = `${userId}_${eventId}`;
    const saveRef = doc(db, 'saved_events', saveDocId);

    try {
      const snap = await getDoc(saveRef);
      if (snap.exists()) {
        await deleteDoc(saveRef);
        return false; // Now unsaved
      } else {
        await setDoc(saveRef, {
          id: saveDocId,
          eventId,
          userId,
          savedAt: new Date().toISOString(),
        });
        return true; // Now saved
      }
    } catch (err) {
      console.warn('Failed to toggle save event in Firestore:', err);
      return false;
    }
  }

  /**
   * Check if user has saved a specific event
   */
  async isEventSaved(eventId: string, userId: string): Promise<boolean> {
    if (!eventId || !userId) return false;
    try {
      const saveRef = doc(db, 'saved_events', `${userId}_${eventId}`);
      const snap = await getDoc(saveRef);
      return snap.exists();
    } catch {
      return false;
    }
  }

  /**
   * Fetch all attending events for a specific user from 'rsvps' collection
   */
  async getUserAttendingEvents(userId: string): Promise<EventItem[]> {
    if (!userId) return [];
    const allEvents = await this.getEvents();

    try {
      const q = query(collection(db, 'rsvps'), where('userId', '==', userId));
      const snap = await getDocs(q);
      const userRsvpDocIds = snap.docs.map((d) => d.data()?.eventId).filter(Boolean);

      if (userRsvpDocIds.length > 0) {
        const setIds = new Set(userRsvpDocIds);
        return allEvents.filter((e) => setIds.has(e.id));
      }
    } catch (err) {
      console.warn('Failed to fetch user rsvps collection:', err);
    }

    return allEvents.filter((e) => e.attendeeIds?.includes(userId));
  }

  /**
   * Fetch all saved events for a specific user from 'saved_events' collection
   */
  async getUserSavedEvents(userId: string): Promise<EventItem[]> {
    if (!userId) return [];
    const allEvents = await this.getEvents();

    try {
      const q = query(collection(db, 'saved_events'), where('userId', '==', userId));
      const snap = await getDocs(q);
      const savedEventIds = snap.docs.map((d) => d.data()?.eventId).filter(Boolean);

      if (savedEventIds.length > 0) {
        const setIds = new Set(savedEventIds);
        return allEvents.filter((e) => setIds.has(e.id));
      }
    } catch (err) {
      console.warn('Failed to fetch user saved_events collection:', err);
    }

    return [];
  }

  /**
   * Delete an event from Firestore and local cache
   */
  async deleteEvent(eventId: string): Promise<boolean> {
    try {
      const docRef = doc(db, 'events', eventId);
      await deleteDoc(docRef);
      console.log(`Event ${eventId} deleted successfully from Firestore`);
    } catch (err) {
      console.warn('Failed to delete event from Firestore:', err);
    }

    this.localEvents = this.localEvents.filter((e) => e.id !== eventId);
    return true;
  }
}

export const eventsRepository = new EventsRepository();
