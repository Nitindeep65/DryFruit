import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";
import { cookieConsent } from "@/lib/use-tracking";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const isConfigured = Boolean(firebaseConfig.projectId && firebaseConfig.apiKey?.startsWith("AIza"));

/** Null when Firebase is not configured. The site then runs without sign-in. */
let auth: Auth | null = null;

if (isConfigured) {
  try {
    // Reuse the app when the dev server reloads this file.
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    startAnalytics(app);
  } catch (error) {
    console.error("[Firebase] Initialization error:", error);
  }
}

/** Visitor statistics, only after "Accept All". They are optional, so a failure is ignored. */
function startAnalytics(app: FirebaseApp) {
  if (typeof window === "undefined") return;
  let started = false;
  const start = () => {
    if (started || cookieConsent.get() !== "all") return;
    started = true;
    isSupported()
      .then((yes) => yes && getAnalytics(app))
      .catch(() => {});
  };
  start();
  cookieConsent.subscribe(start);
}

export { auth };
