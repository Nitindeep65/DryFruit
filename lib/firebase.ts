import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Validate Firebase configuration
const isFirebaseConfigured = () => {
  return !!(
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.apiKey !== "your-firebase-api-key" &&
    firebaseConfig.projectId !== "your-project-id"
  );
};

// Only initialize Firebase if properly configured
let app: any = null;
let auth: any = null;
let analyticsPromise: Promise<any> | null = null;

if (isFirebaseConfigured()) {
  // Prevent re-initialising on hot-reload in dev
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);

  // Analytics only runs in the browser (not during SSR/SSG)
  analyticsPromise = isSupported().then((yes) =>
    yes ? getAnalytics(app) : null
  ).catch((err) => {
    console.warn('[Firebase Analytics] Failed to initialize:', err.message);
    return null;
  });
} else {
  console.warn('[Firebase] Not initialized - missing or invalid configuration');
}

export { app, auth, analyticsPromise };
