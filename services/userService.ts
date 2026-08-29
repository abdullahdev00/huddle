import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../data/firebase';
import { encryptionService } from './encryptionService';

export interface FullUserProfile {
  uid: string;
  role: 'user' | 'organizer';
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  country?: string;
  countryCode?: string;
  city: string;
  bio: string;
  avatarUrl?: string;

  // Social Links
  linkedinUrl?: string;
  twitterUrl?: string;
  githubUrl?: string;
  websiteUrl?: string;

  // Organizer Verification Details
  cnic?: string;
  companyName?: string;
  designation?: string;
  companyWebsite?: string;
  isVerified?: boolean;

  _encrypted?: boolean;
  updatedAt?: any;
}

const SENSITIVE_FIELDS: (keyof FullUserProfile)[] = [
  'name',
  'phone',
  'whatsapp',
  'country',
  'city',
  'bio',
  'cnic',
  'companyName',
  'designation',
  'linkedinUrl',
  'twitterUrl',
  'githubUrl',
  'websiteUrl',
  'companyWebsite',
];

class UserService {
  /**
   * Save User Profile to Firestore (Encrypted if enabled in .env)
   */
  async saveUserProfile(profile: FullUserProfile): Promise<void> {
    if (!profile.uid) throw new Error('Missing User ID.');

    // Calculate verification status: Organizers require CNIC and Organization name
    profile.isVerified =
      profile.role === 'organizer'
        ? !!(profile.cnic?.trim() && profile.companyName?.trim())
        : true;

    // Apply conditional encryption to all sensitive fields
    const payload = encryptionService.encryptSensitiveFields(profile, SENSITIVE_FIELDS);
    payload.updatedAt = serverTimestamp();

    const userDocRef = doc(db, 'users', profile.uid);
    await setDoc(userDocRef, payload, { merge: true });
  }

  /**
   * Fetch User Profile from Firestore (Decrypted if encrypted)
   */
  async getUserProfile(uid: string): Promise<FullUserProfile | null> {
    if (!uid) return null;

    const userDocRef = doc(db, 'users', uid);
    const snap = await getDoc(userDocRef);

    if (!snap.exists()) return null;

    const rawData = snap.data() as FullUserProfile;
    // Apply automatic decryption for sensitive fields
    return encryptionService.decryptSensitiveFields(rawData, SENSITIVE_FIELDS);
  }
}

export const userService = new UserService();
