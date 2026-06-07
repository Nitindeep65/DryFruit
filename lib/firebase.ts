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

// Debug: Log what we're receiving (only in browser)
if (typeof window !== 'undefined') {
  console.log('[Firebase Debug] Environment variables:', {
    apiKey: firebaseConfig.apiKey ? `${firebaseConfig.apiKey.substring(0, 10)}...` : 'MISSING',
    authDomain: firebaseConfig.authDomain || 'MISSING',
    projectId: firebaseConfig.projectId || 'MISSING',
    storageBucket: firebaseConfig.storageBucket || 'MISSING',
    messagingSenderId: firebaseConfig.messagingSenderId || 'MISSING',
    appId: firebaseConfig.appId ? `${firebaseConfig.appId.substring(0, 15)}...` : 'MISSING',
  });
}

// Validate Firebase configuration
const isFirebaseConfigValid = () => {
  const hasRequiredFields = !!(
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.apiKey.startsWith('AIza') // Basic validation
  );
  
  if (!hasRequiredFields) {
    console.warn('[Firebase] Configuration missing or invalid. Authentication features will be disabled.');
    return false;
  }
  
  return true;
};

// Only initialize Firebase if properly configured
let app: any = null;
let auth: any = null;
let analyticsPromise: Promise<any> | null = null;

if (isFirebaseConfigValid()) {
  try {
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
    
    console.log('[Firebase] Successfully initialized');
  } catch (error) {
    console.error('[Firebase] Initialization error:', error);
  }
}

export { app, auth, analyticsPromise };
