"use client";

// Stands in for lib/auth-context.tsx in the test copy of the site. A browser with
// a token is signed in as Alice. The server still checks the token itself.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "firebase/auth";
import { forgetOtherAddresses } from "@/lib/saved-address";

const person = (uid: string, email: string, displayName: string) => ({ uid, email, displayName, providerData: [] }) as unknown as User;
const alice = person("uid1", "alice@example.com", "Alice A");
const bob = person("uid2", "bob@example.com", "Bob B");
const nothing: (...args: unknown[]) => Promise<void> = async () => {};

function useFakeAuth() {
  const [state, setState] = useState<{ user: User | null; loading: boolean }>({ user: null, loading: true });

  useEffect(() => {
    const timer = setTimeout(() => setState({ user: localStorage.getItem("test-token") ? alice : null, loading: false }), 0);
    return () => clearTimeout(timer);
  }, []);

  return {
    ...state,
    isAuthOpen: false,
    authStep: "method",
    authError: "",
    // Pressing "Sign in" or "Continue with Google" lets the next person in.
    openAuth: () => setState({ user: bob, loading: false }),
    closeAuth: () => {},
    clearAuthError: () => {},
    signInWithGoogle: async () => setState({ user: bob, loading: false }),
    sendOtp: nothing,
    verifyOtp: nothing,
    logout: async () => {
      localStorage.removeItem("test-token");
      forgetOtherAddresses();
      setState({ user: null, loading: false });
    },
    updateUserProfile: nothing,
    authHeaders,
  };
}

async function authHeaders(): Promise<Record<string, string>> {
  const token = localStorage.getItem("test-token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const AuthContext = createContext<ReturnType<typeof useFakeAuth> | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  return <AuthContext.Provider value={useFakeAuth()}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside <AuthProvider>");
  return auth;
}
