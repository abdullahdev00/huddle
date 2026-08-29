import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithCredential,
  User,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../data/firebase';

export interface UserProfileData {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  bio?: string;
  location?: string;
  role?: 'user' | 'organizer' | 'admin';
  createdAt?: any;
}

class AuthService {
  /**
   * Log in user with Email & Password
   */
  async loginWithEmail(email: string, pass: string): Promise<User> {
    try {
      const userCred = await signInWithEmailAndPassword(auth, email.trim(), pass);
      return userCred.user;
    } catch (err: any) {
      throw new Error(this.formatAuthError(err));
    }
  }

  /**
   * Register new user with Name, Email & Password
   */
  async registerWithEmail(name: string, email: string, pass: string): Promise<User> {
    try {
      const userCred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      const user = userCred.user;

      // Update Firebase Auth profile display name
      if (name.trim()) {
        await updateProfile(user, {
          displayName: name.trim(),
          photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(name.trim())}&background=FF5A36&color=fff`,
        });
      }

      // Send Firebase Email Verification Link
      try {
        const { sendEmailVerification } = await import('firebase/auth');
        await sendEmailVerification(user);
      } catch (e) {
        console.warn('Could not send email verification link:', e);
      }

      // Create initial Firestore user document
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: name.trim() || 'Huddle User',
        photoURL: user.photoURL,
        role: 'user',
        isEmailVerified: false,
        createdAt: serverTimestamp(),
      });

      return user;
    } catch (err: any) {
      throw new Error(this.formatAuthError(err));
    }
  }

  /**
   * Resend Firebase Email Verification Link
   */
  async sendVerificationLink(): Promise<void> {
    if (auth.currentUser) {
      const { sendEmailVerification } = await import('firebase/auth');
      await sendEmailVerification(auth.currentUser);
    }
  }

  /**
   * Check if current user has verified their email via Firebase Link
   */
  async checkVerificationStatus(): Promise<boolean> {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    const isVerified = auth.currentUser.emailVerified;

    if (isVerified) {
      await setDoc(
        doc(db, 'users', auth.currentUser.uid),
        { isEmailVerified: true },
        { merge: true }
      );
    }
    return isVerified;
  }

  /**
   * Check if user email is verified from Firestore or Auth state
   */
  async isEmailVerified(uid: string): Promise<boolean> {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      if (auth.currentUser.emailVerified) {
        await setDoc(
          doc(db, 'users', uid),
          { isEmailVerified: true },
          { merge: true }
        );
        return true;
      }
    }
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      return snap.data()?.isEmailVerified === true;
    }
    return false;
  }

  /**
   * Send Password Reset Email
   */
  async sendPasswordReset(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err: any) {
      throw new Error(this.formatAuthError(err));
    }
  }

  /**
   * Log in using Google Auth Credential (ID Token)
   */
  async loginWithGoogleCredential(idToken: string): Promise<User> {
    try {
      const credential = GoogleAuthProvider.credential(idToken);
      const userCred = await signInWithCredential(auth, credential);
      const user = userCred.user;

      // Ensure Firestore user document exists
      const userDocRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(userDocRef);
      if (!docSnap.exists()) {
        await setDoc(userDocRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || 'Google User',
          photoURL: user.photoURL,
          role: 'user',
          createdAt: serverTimestamp(),
        });
      }

      return user;
    } catch (err: any) {
      throw new Error(this.formatAuthError(err));
    }
  }

  /**
   * Log out user
   */
  async logout(): Promise<void> {
    try {
      await signOut(auth);
    } catch (err: any) {
      console.error('Logout error:', err);
    }
  }

  /**
   * Translate Firebase Error Codes into friendly user strings
   */
  private formatAuthError(error: any): string {
    const code = error?.code || '';
    switch (code) {
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Invalid email or password. Please check your credentials and try again.';
      case 'auth/email-already-in-use':
        return 'An account with this email address already exists.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters long.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please wait a moment and try again.';
      case 'auth/network-request-failed':
        return 'Network connection failed. Please check your internet connection.';
      default:
        return error?.message || 'Authentication failed. Please try again.';
    }
  }
}

export const authService = new AuthService();
