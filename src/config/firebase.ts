import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * TrailMap Firebase configuration (connected to project `anand-59a5f` by default,
 * overridable via VITE_FIREBASE_* environment variables).
 */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyBk1jZw3AqMvF5vinKmPNTHW3_d39XuiDw',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'anand-59a5f.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'anand-59a5f',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'anand-59a5f.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '672237679196',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:672237679196:web:12ec0b932f5f9e70faec99',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-ZJF949LFEG',
};

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const COLLECTIONS = {
  USERS: 'trailmap_users',
  PUBLIC_PROFILES: 'trailmap_public_profiles',
  CUSTOM_ROADMAPS: 'trailmap_custom_roadmaps',
  ACTIVITIES: 'trailmap_activities',
  CMS_CATALOG: 'trailmap_cms',
  ADMINS: 'trailmap_admins',
} as const;
