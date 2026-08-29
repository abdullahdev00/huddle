import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  browserLocalPersistence,
  Auth,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "AIzaSyCQ1u_cc9ywr_mml5qKabLIxqpepTy7Tp0",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "huddle-992c1.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "huddle-992c1",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "huddle-992c1.firebasestorage.app",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "1055121899492",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:1055121899492:web:86d057d44a5ff0847c91f1",
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-4L4PVEY8G4",
};

export const googleClientId =
  process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ||
  "1055121899492-np72os8knipiuibu78a3h29ock5s6p8b.apps.googleusercontent.com";

// Initialize Firebase Singleton Services
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Auth with persistent storage for React Native / Expo Go & Web
let authInstance: Auth;
try {
  authInstance = getAuth(app);
} catch {
  authInstance = initializeAuth(app, {
    persistence: browserLocalPersistence,
  });
}

export const auth = authInstance;
export const db = getFirestore(app);
export const storage = getStorage(app);


