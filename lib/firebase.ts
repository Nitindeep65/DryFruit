import { FirebaseError } from "firebase/app";
import {
  getAuth, GoogleAuthProvider, onAuthStateChanged, RecaptchaVerifier, signInWithPhoneNumber, signInWithPopup, signOut, updateEmail, updateProfile,
} from "firebase/auth";
import { firebaseApp } from "@/lib/firebase-app";

/**
 * Google's sign-in code. It is a third of all the code of a page, and most visitors never sign in.
 * So never import this file directly: `lib/auth-context.tsx` loads it when it is needed.
 */
export const auth = getAuth(firebaseApp());
export {
  FirebaseError, GoogleAuthProvider, onAuthStateChanged, RecaptchaVerifier, signInWithPhoneNumber, signInWithPopup, signOut, updateEmail, updateProfile,
};
