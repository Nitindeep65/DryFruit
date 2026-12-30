"use client";

import { useAuth } from "@/lib/auth-context";

/** Who is signed in, with the way out. People share computers, and the checkout has no menu. */
export function SignedInLine() {
  const { user, logout } = useAuth();
  if (!user) return null;
  return (
    <p className="flex min-w-0 items-center gap-2">
      <span className="truncate">Signed in as {user.displayName ?? user.phoneNumber ?? user.email}</span>
      <button type="button" onClick={() => logout()} className="min-h-11 shrink-0 cursor-pointer rounded-md font-semibold text-terracotta underline underline-offset-4">Sign out</button>
    </p>
  );
}
