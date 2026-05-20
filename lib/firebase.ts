import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY             ?? "AIzaSyCDJNn6tDaqadgVOhotbXgFoUCjB2X8gcA",
  authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN         ?? "aconews-140cb.firebaseapp.com",
  projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID          ?? "aconews-140cb",
  storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET      ?? "aconews-140cb.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "717971510356",
  appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID              ?? "1:717971510356:web:b3aef0880a2164312189c1",
  measurementId:     process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID      ?? "G-N956BW83W3",
};

// Prevent re-initialising on hot-reload in dev
const app  = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

// Analytics only runs in the browser (not during SSR/SSG)
const analyticsPromise = isSupported().then((yes) =>
  yes ? getAnalytics(app) : null
);

export { app, auth, analyticsPromise };
