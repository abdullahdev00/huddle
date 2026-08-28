import { OrganizerProfile } from '../types/user';

export const organizersRepository = {
  async getOrganizerProfile(organizerId: string): Promise<OrganizerProfile | null> {
    await new Promise((r) => setTimeout(r, 80));
    return {
      uid: organizerId,
      name: 'Code for Pakistan',
      email: 'contact@codeforpakistan.org',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      role: 'organizer',
      verified: true,
      businessName: 'Code for Pakistan Foundation',
      pastEventsCount: 14,
      rating: 4.9,
      savedEvents: [],
      createdAt: '2025-01-01T00:00:00Z',
    };
  },
};
