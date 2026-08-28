import { UserProfile } from '../types/user';

const MOCK_USER: UserProfile = {
  uid: 'usr-1',
  name: 'Hamza Khan',
  email: 'hamza@example.com',
  avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
  role: 'attendee',
  verified: true,
  city: 'Karachi',
  savedEvents: ['evt-1', 'evt-3'],
  createdAt: '2026-08-01T00:00:00Z',
};

export const usersRepository = {
  async getCurrentUser(uid: string = 'usr-1'): Promise<UserProfile | null> {
    await new Promise((r) => setTimeout(r, 60));
    return { ...MOCK_USER, uid };
  },

  async toggleSaveEvent(userId: string, eventId: string): Promise<string[]> {
    const isSaved = MOCK_USER.savedEvents.includes(eventId);
    if (isSaved) {
      MOCK_USER.savedEvents = MOCK_USER.savedEvents.filter((id) => id !== eventId);
    } else {
      MOCK_USER.savedEvents.push(eventId);
    }
    return [...MOCK_USER.savedEvents];
  },
};
