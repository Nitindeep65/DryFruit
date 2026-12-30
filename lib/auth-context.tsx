"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import type { ConfirmationResult, RecaptchaVerifier, User } from "firebase/auth";
import { hasFirebase } from "@/lib/firebase-ready";
import { forgetOtherAddresses } from "@/lib/saved-address";
import { whenQuiet } from "@/lib/when-quiet";

// ─── Google's sign-in code, loaded when it is needed ──────────────────────────

type Firebase = typeof import("@/lib/firebase");
let firebase: Firebase | null = null;
let arriving: Promise<Firebase> | null = null;

const loadFirebase = () =>
  (arriving ??= import("@/lib/firebase").then(
    (loaded) => (firebase = loaded),
    (error) => {
      arriving = null; // the next try loads it again
      throw error;
    }
  ));

/** These pages wait until it is known who is signed in. */
const MUST_KNOW = /^\/(account|checkout)(\/|$)/;

/** "yes" while someone is signed in here, so that the next page looks at once. It says nothing about who, and without it the page still looks, only later. */
const SIGNED_IN = "valleynuts-signed-in";
const wasSignedIn = {
  get() {
    try { return localStorage.getItem(SIGNED_IN) === "yes"; } catch { return false; }
  },
  set(yes: boolean) {
    try {
      if (yes) localStorage.setItem(SIGNED_IN, "yes");
      else localStorage.removeItem(SIGNED_IN);
    } catch {} // storage switched off
  },
};

/**
 * True when Firebase keeps nobody in this browser. It asks the places where Firebase keeps a session, because
 * loading Firebase only to hear "nobody" is what most visits would do. In doubt it says false.
 */
async function surelySignedOut() {
  const isSession = (key: IDBValidKey) => String(key).startsWith("firebase:authUser");
  try {
    if (Object.keys(localStorage).some(isSession)) return false;
    if (!(await indexedDB.databases()).some(({ name }) => name === "firebaseLocalStorageDb")) return true;
    const keys = await new Promise<IDBValidKey[]>((resolve, reject) => {
      const opening = indexedDB.open("firebaseLocalStorageDb");
      opening.onerror = opening.onblocked = reject;
      opening.onsuccess = () => {
        const database = opening.result;
        try {
          const asking = database.transaction("firebaseLocalStorage").objectStore("firebaseLocalStorage").getAllKeys();
          asking.onsuccess = () => resolve(asking.result);
          asking.onerror = reject;
        } catch (error) {
          reject(error);
        } finally {
          database.close(); // waits for the answer
        }
      };
    });
    return !keys.some(isSession);
  } catch {
    return false; // an old browser, or storage switched off
  }
}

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
  const [loading, setLoading]                   = useState(hasFirebase);
  const [ready, setReady]                       = useState(false);
  const [isAuthOpen, setIsAuthOpen]             = useState(false);
  const [authStep, setAuthStep]                 = useState<AuthStep>("method");
  const [authError, setAuthError]               = useState("");
  const [confirmation, setConfirmation]         = useState<ConfirmationResult | null>(null);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState<RecaptchaVerifier | null>(null);

  const mustKnow = MUST_KNOW.test(usePathname());

  /** Loads the sign-in code, once. From then on the page follows who is signed in. */
  const start = useCallback(async () => {
    const loaded = await loadFirebase();
    setReady(true);
    return loaded;
  }, []);

  useEffect(() => {
    if (!hasFirebase || !mustKnow) return;
    // If it cannot be loaded, the page offers to sign in.
    loadFirebase().then(() => setReady(true), () => setLoading(false));
  }, [mustKnow]);

  // Elsewhere only the menu shows it, so the page itself comes first.
  useEffect(() => {
    if (!hasFirebase) return;
    const look = () => void start().catch(() => {});
    const before = wasSignedIn.get();
    if (before) look();
    // On every visit, because a session can also begin or end where we do not see it.
    const callOff = before ? undefined : whenQuiet(async () => {
      if (await surelySignedOut()) forgetOtherAddresses();
      else look();
    });
    // Signing in in another tab signs in here too.
    const onStorage = ({ key, newValue }: StorageEvent) => { if (key === SIGNED_IN && newValue === "yes") look(); };
    window.addEventListener("storage", onStorage);
    return () => {
      callOff?.();
      window.removeEventListener("storage", onStorage);
    };
  }, [start]);

  // Track Firebase auth state
  useEffect(() => {
    if (!ready || !firebase) return;
    const { auth, onAuthStateChanged } = firebase;
    return onAuthStateChanged(auth, (u) => {
      forgetOtherAddresses(u?.uid); // Firebase can also end a session by itself, without logout()
      wasSignedIn.set(u !== null);
      setUser(u);
      setLoading(false);
    });
  }, [ready]);

  const openAuth = useCallback(() => {
    // Now, so that the window of Google opens at once when its button is pressed. Browsers block a late one.
    if (hasFirebase) {
      start().then(async ({ auth }) => {
        // Pressed before it was known that someone is signed in: then there is nothing to ask.
        await auth.authStateReady();
        if (auth.currentUser) setIsAuthOpen(false);
      }).catch(() => {});
    }
    setAuthStep("method");
    setAuthError("");
    setIsAuthOpen(true);
  }, [start]);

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
    if (!hasFirebase) {
      setAuthError("Authentication is not configured");
      return;
    }
    
    setAuthError("");
    setAuthStep("loading");
    try {
      const { auth, GoogleAuthProvider, signInWithPopup } = firebase ?? (await start());
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(auth, provider);
      setAuthStep("success");
      setTimeout(closeAuth, 1200);
    } catch (err) {
      setAuthError(friendlyError(err));
      setAuthStep("method");
    }
  }, [closeAuth, start]);

  // ── Phone OTP ───────────────────────────────────────────────────────────────
  const sendOtp = useCallback(async (phone: string) => {
    if (!hasFirebase) {
      setAuthError("Authentication is not configured");
      return;
    }
    
    setAuthError("");
    setAuthStep("loading");
    try {
      const { auth, RecaptchaVerifier, signInWithPhoneNumber } = firebase ?? (await start());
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
  }, [recaptchaVerifier, start]);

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
    if (!firebase) return; // nobody can be signed in before it is there
    const { auth, signOut } = firebase;
    forgetOtherAddresses(); // people share computers. First, in case signing out fails or the tab is closed
    await signOut(auth);
  }, []);

  const authHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const token = await firebase?.auth.currentUser?.getIdToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  const updateUserProfile = useCallback(async ({
    firstName, lastName, email,
  }: { firstName: string; lastName: string; email: string }) => {
    const current = firebase?.auth.currentUser;
    if (!firebase || !current) return;
    await firebase.updateProfile(current, {
      displayName: `${firstName} ${lastName}`.trim(),
    });
    if (email) {
      try { await firebase.updateEmail(current, email); } catch {}
    }
    // Someone else may have signed in while this was saving.
    if (firebase.auth.currentUser === current) setUser({ ...current });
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
  // Without Firebase it was its code that could not be loaded.
  const code = !firebase ? "auth/network-request-failed" : error instanceof firebase.FirebaseError ? error.code : "";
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
