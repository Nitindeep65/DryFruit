"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

/** What the sign-in service says when the shop has no keys for it. */
const NOT_SET_UP = "Authentication is not configured";

export function SignInError({ className }: { className?: string }) {
  const { authError } = useAuth();
  if (!authError) return null;
  return (
    <p role="alert" className={cn("rounded-lg border border-destructive/40 bg-card p-3.5 text-sm leading-relaxed text-destructive", className)}>
      {authError === NOT_SET_UP ? <>Sign-in does not work at the moment. Please try again later, or <a href="/support#contact" className="underline underline-offset-4">write to us</a>.</> : authError}
    </p>
  );
}

/** Signs in with one press. `main` is for a page where this is the next step, such as the checkout. */
export function GoogleSignIn({ main, onPress, className }: { main?: boolean; onPress?: () => void; className?: string }) {
  const { authStep, signInWithGoogle } = useAuth();
  const busy = authStep === "loading";
  return (
    <div className={className}>
      {main && <SignInError className="mb-4" />}
      <Button variant="quiet" size="xl" data-count="account" disabled={busy} onClick={() => { onPress?.(); signInWithGoogle(); }} className={cn("w-full bg-card", main && "h-13 border-2 border-walnut text-lg")}>
        {busy ? <Loader2 className="size-5 animate-spin" /> : <GoogleIcon />}
        {busy ? "Waiting for Google…" : "Continue with Google"}
      </Button>
      {main && <SignInTerms className="mt-3" />}
    </div>
  );
}

export function SignInTerms({ onLeave, className }: { onLeave?: () => void; className?: string }) {
  return (
    <p className={cn("text-sm leading-relaxed text-muted-foreground", className)}>
      By signing in you agree to our{" "}
      <Link href="/terms" onClick={onLeave} className="text-walnut underline underline-offset-4">terms</Link> and{" "}
      <Link href="/terms#privacy" onClick={onLeave} className="text-walnut underline underline-offset-4">privacy policy</Link>.
    </p>
  );
}

// Google's own "G", which lucide does not have. Google asks for these colours.
function GoogleIcon() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}
