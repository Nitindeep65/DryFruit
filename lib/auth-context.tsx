"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import {
  type User,
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  updateProfile,
  updateEmail,
  type ConfirmationResult,
} from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { auth } from "@/lib/firebase";
import { forgetOtherAddresses } from "@/lib/saved-address";

// ─── Types ────────────────────────────────────────────────────────────────────

type AuthStep =
  | "idle"           // modal closed / not started
  | "method"         // choose Google or Phone
  | "phone-entry"    // enter phone number
  | "otp-entry"      // enter OTP
  | "loading"        // any async op in progress
  | "success";       // just signed in

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  // modal state
  isAuthOpen: boolean;
  authStep: AuthStep;
  openAuth: () => void;
  closeAuth: () => void;
  // actions
  signInWithGoogle: () => Promise<void>;
  sendOtp: (phone: string) => Promise<void>;
  verifyOtp: (otp: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Headers that prove to our API who is signed in. Empty when signed out. */
  authHeaders: () => Promise<Record<string, string>>;
  updateUserProfile: (data: { firstName: string; lastName: string; email: string }) => Promise<void>;
  // error
  authError: string;
  clearAuthError: () => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]                         = useState<User | null>(null);
  const [loading, setLoading]                   = useState(Boolean(auth));
  const [isAuthOpen, setIsAuthOpen]             = useState(false);
  const [authStep, setAuthStep]                 = useState<AuthStep>("method");
  const [authError, setAuthError]               = useState("");
  const [confirmation, setConfirmation]         = useState<ConfirmationResult | null>(null);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState<RecaptchaVerifier | null>(null);

  // Track Firebase auth state
  useEffect(() => {
    if (!auth) return; // Firebase is not configured, so nobody can be signed in

    const unsub = onAuthStateChanged(auth, (u) => {
      forgetOtherAddresses(u?.uid); // Firebase can also end a session by itself, without logout()
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  const openAuth = useCallback(() => {
    setAuthStep("method");
    setAuthError("");
    setIsAuthOpen(true);
  }, []);

  const closeAuth = useCallback(() => {
    setIsAuthOpen(false);
    setAuthStep("method");
    setAuthError("");
    // Clean up reCAPTCHA
    if (recaptchaVerifier) {
      try { recaptchaVerifier.clear(); } catch {}
      setRecaptchaVerifier(null);
    }
  }, [recaptchaVerifier]);

  const clearAuthError = useCallback(() => setAuthError(""), []);

  // ── Google sign-in ──────────────────────────────────────────────────────────
  const signInWithGoogle = useCallback(async () => {
    if (!auth) {
      setAuthError("Authentication is not configured");
      return;
    }
    
    setAuthError("");
    setAuthStep("loading");
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(auth, provider);
      setAuthStep("success");
      setTimeout(closeAuth, 1200);
    } catch (err) {
      setAuthError(friendlyError(err));
      setAuthStep("method");
    }
  }, [closeAuth]);

  // ── Phone OTP ───────────────────────────────────────────────────────────────
  const sendOtp = useCallback(async (phone: string) => {
    if (!auth) {
      setAuthError("Authentication is not configured");
      return;
    }
    
    setAuthError("");
    setAuthStep("loading");
    try {
      // Create / reuse invisible reCAPTCHA
      let verifier = recaptchaVerifier;
      if (!verifier) {
        verifier = new RecaptchaVerifier(auth, "recaptcha-container", {
          size: "invisible",
          callback: () => {},
          'error-callback': (error: unknown) => {
            console.error('[reCAPTCHA] Error:', error);
            setAuthError('reCAPTCHA verification failed. Please refresh and try again.');
          }
        });
        setRecaptchaVerifier(verifier);
      }
      const result = await signInWithPhoneNumber(auth, phone, verifier);
      setConfirmation(result);
      setAuthStep("otp-entry");
    } catch (err) {
      setAuthError(friendlyError(err));
      setAuthStep("phone-entry");
      // Reset reCAPTCHA on error so it can be retried
      if (recaptchaVerifier) {
        try { recaptchaVerifier.clear(); } catch {}
        setRecaptchaVerifier(null);
      }
    }
  }, [recaptchaVerifier]);

  const verifyOtp = useCallback(async (otp: string) => {
    if (!confirmation) return;
    setAuthError("");
    setAuthStep("loading");
    try {
      await confirmation.confirm(otp);
      setAuthStep("success");
      setTimeout(closeAuth, 1200);
    } catch (err) {
      setAuthError(friendlyError(err));
      setAuthStep("otp-entry");
    }
  }, [confirmation, closeAuth]);

  const logout = useCallback(async () => {
    if (!auth) return;
    forgetOtherAddresses(); // people share computers. First, in case signing out fails or the tab is closed
    await signOut(auth);
  }, []);

  const authHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const token = await auth?.currentUser?.getIdToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  const updateUserProfile = useCallback(async ({
    firstName, lastName, email,
  }: { firstName: string; lastName: string; email: string }) => {
    const current = auth?.currentUser;
    if (!current) return;
    await updateProfile(current, {
      displayName: `${firstName} ${lastName}`.trim(),
    });
    if (email) {
      try { await updateEmail(current, email); } catch {}
    }
    // Someone else may have signed in while this was saving.
    if (auth?.currentUser === current) setUser({ ...current });
  }, []);

  return (
    <AuthContext.Provider value={{
      user, loading,
      isAuthOpen, authStep,
      openAuth, closeAuth,
      signInWithGoogle, sendOtp, verifyOtp,
      logout, authHeaders, updateUserProfile,
      authError, clearAuthError,
    }}>
      {children}
      {/* Invisible reCAPTCHA anchor — must be in DOM before sendOtp is called */}
      <div id="recaptcha-container" />
    </AuthContext.Provider>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function friendlyError(error: unknown): string {
  const code = error instanceof FirebaseError ? error.code : "";
  const map: Record<string, string> = {
    "auth/popup-closed-by-user":       "Sign-in popup was closed. Please try again.",
    "auth/popup-blocked":              "Popup was blocked by your browser. Please allow popups.",
    "auth/cancelled-popup-request":    "Another sign-in is already in progress.",
    "auth/account-exists-with-different-credential":
                                       "An account already exists with this email using a different sign-in method.",
    "auth/invalid-phone-number":       "Please enter a valid phone number with country code (e.g. +91 98765 43210).",
    "auth/too-many-requests":          "Too many attempts. Please wait a moment and try again.",
    "auth/invalid-verification-code":  "Incorrect OTP. Please check and try again.",
    "auth/code-expired":               "OTP has expired. Please request a new one.",
    "auth/missing-phone-number":       "Please enter your phone number.",
    "auth/quota-exceeded":             "SMS quota exceeded. Please try again later.",
    "auth/network-request-failed":     "Network error. Please check your connection.",
  };
  return map[code] ?? "Something went wrong. Please try again.";
}
