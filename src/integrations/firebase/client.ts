import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth, GoogleAuthProvider } from 'firebase/auth';

const env = import.meta.env as Record<string, string | undefined>;

const rawApiKey = (env['VITE_FIREBASE_API_KEY'] ?? '').trim();
const rawProjectId = (env['VITE_FIREBASE_PROJECT_ID'] ?? '').trim();

export const isFirebaseConfigured =
  rawApiKey.length > 0 &&
  rawApiKey !== 'REDACTED' &&
  !rawApiKey.startsWith('your-') &&
  rawProjectId.length > 0 &&
  !rawProjectId.startsWith('your-');

const firebaseConfig = {
  apiKey: rawApiKey,
  authDomain: env['VITE_FIREBASE_AUTH_DOMAIN'] ?? '',
  projectId: rawProjectId,
  storageBucket: env['VITE_FIREBASE_STORAGE_BUCKET'] ?? '',
  messagingSenderId: env['VITE_FIREBASE_MESSAGING_SENDER_ID'] ?? '',
  appId: env['VITE_FIREBASE_APP_ID'] ?? '',
  measurementId: env['VITE_FIREBASE_MEASUREMENT_ID'] ?? '',
};

let app: FirebaseApp | null = null;
let authInstance: Auth | null = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig);
  authInstance = getAuth(app);

  // Analytics is browser-only (not available in SSR/Workers context)
  if (typeof window !== 'undefined') {
    import('firebase/analytics').then(({ getAnalytics }) => {
      try {
        if (app) getAnalytics(app);
      } catch {
        /* ignore analytics errors */
      }
    });
  }
}

export const firebaseAuth: Auth | null = authInstance;
export const googleProvider = isFirebaseConfigured ? new GoogleAuthProvider() : null;
export default app;
