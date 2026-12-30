"use client";

import Link from "next/link";
import { useState } from "react";
import { CircleCheck, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { SHOP } from "@/lib/shop-facts";
import { cn } from "@/lib/utils";

/** Off since before the redesign. True shows "Continue with your mobile number"; Firebase then needs phone sign-in. */
const PHONE_SIGN_IN: boolean = false;

/** What the sign-in service says when the shop has no keys for it. */
const NOT_SET_UP = "Authentication is not configured";

const fieldStyle = "h-12 border-walnut/50 bg-card px-3.5 text-base text-walnut md:text-base focus-visible:border-walnut";

export function AuthModal() {
  const { isAuthOpen, authStep, openAuth, closeAuth, signInWithGoogle, sendOtp, verifyOtp, authError, clearAuthError } = useAuth();

  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [showPhone, setShowPhone] = useState(false);
  /** What the shopper pressed last. While it runs, its screen stays, with a busy button. */
  const [pressed, setPressed] = useState<"google" | "send" | "resend" | "verify">("google");

  // Start empty the next time the window opens.
  const [wasOpen, setWasOpen] = useState(isAuthOpen);
  if (wasOpen !== isAuthOpen) {
    setWasOpen(isAuthOpen);
    if (!isAuthOpen) { setPhone(""); setCode(""); setShowPhone(false); }
  }

  const busy = authStep === "loading";
  const screen =
    authStep === "success" ? "success"
    : authStep === "otp-entry" || (busy && (pressed === "verify" || pressed === "resend")) ? "code"
    : authStep === "phone-entry" || showPhone ? "phone"
    : "choose";

  const send = (as: "send" | "resend") => {
    setPressed(as);
    setCode("");
    return sendOtp(`+91${phone}`);
  };

  const text = {
    choose: { title: "Sign in", why: "Your orders are kept in your account, so you can follow them and find them again." },
    phone: { title: "Your mobile number", why: "We send a code with 6 digits to this number." },
    code: { title: "Enter the code", why: `We sent 6 digits to +91 ${phone}.` },
    success: { title: "You are signed in", why: "This window closes by itself." },
  }[screen];

  return (
    <Dialog
      open={isAuthOpen}
      onOpenChange={(open) => !open && closeAuth()}
      // A press beside the window must not throw away a number or a code.
      disablePointerDismissal={screen !== "choose" || busy}
    >
      {/* Near the top on a phone, so the keyboard does not cover it. */}
      <DialogContent
        showCloseButton={false}
        className="top-4 max-h-[calc(100dvh-2rem)] translate-y-0 gap-0 overflow-y-auto overscroll-contain bg-background p-5 sm:top-1/2 sm:max-w-md sm:-translate-y-1/2 sm:p-7"
      >
        <DialogTitle className="pr-12 pt-1 text-[1.75rem] leading-tight text-walnut">{text.title}</DialogTitle>
        <DialogDescription className="mt-1 text-base leading-relaxed">{text.why}</DialogDescription>

        {authError && (
          <p role="alert" className="mt-4 rounded-lg border border-destructive/40 bg-card p-3.5 text-sm leading-relaxed text-destructive">
            {authError === NOT_SET_UP ? `Sign-in does not work at the moment. Please try again later, or write to ${SHOP.email}.` : authError}
          </p>
        )}

        {screen === "choose" && (
          <div className="mt-6 space-y-3">
            <Button variant="quiet" size="xl" disabled={busy} onClick={() => { setPressed("google"); signInWithGoogle(); }} className="w-full bg-card">
              {busy ? <Loader2 className="size-5 animate-spin" /> : <GoogleIcon />}
              {busy ? "Waiting for Google…" : "Continue with Google"}
            </Button>
            {PHONE_SIGN_IN && (
              <Button variant="quiet" size="xl" disabled={busy} onClick={() => { clearAuthError(); setShowPhone(true); }} className="w-full bg-card">
                Continue with your mobile number
              </Button>
            )}
            <p className="pt-2 text-sm leading-relaxed text-muted-foreground">
              By signing in you agree to our{" "}
              <Link href="/terms" onClick={closeAuth} className="text-walnut underline underline-offset-4">terms</Link> and{" "}
              <Link href="/terms#privacy" onClick={closeAuth} className="text-walnut underline underline-offset-4">privacy policy</Link>.
            </p>
          </div>
        )}

        {screen === "phone" && (
          <form onSubmit={(event) => { event.preventDefault(); if (phone.length === 10) send("send"); }} className="mt-6">
            <label htmlFor="sign-in-phone" className="mb-1.5 block text-sm font-semibold text-walnut">Mobile number</label>
            <div className="flex items-center gap-2">
              <span className="text-base font-medium text-muted-foreground" aria-hidden="true">+91</span>
              <Input
                id="sign-in-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                value={phone}
                // A pasted or filled-in number can start with 0 or +91.
                onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").replace(/^(91|0)(?=\d{10})/, "").slice(0, 10))}
                placeholder="98765 43210"
                aria-describedby="sign-in-phone-hint"
                autoFocus
                className={fieldStyle}
              />
            </div>
            <p id="sign-in-phone-hint" className="mt-1.5 text-sm text-muted-foreground">10 digits, an Indian number</p>
            <Button type="submit" variant="cta" size="xl" disabled={busy || phone.length < 10} className="mt-5 w-full">
              {busy ? <><Loader2 className="animate-spin" /> Sending…</> : "Send the code"}
            </Button>
            <TextButton disabled={busy} onClick={() => { openAuth(); setShowPhone(false); }}>Sign in another way</TextButton>
          </form>
        )}

        {screen === "code" && (
          <form onSubmit={(event) => { event.preventDefault(); if (code.length === 6) { setPressed("verify"); verifyOtp(code); } }} className="mt-6">
            <label htmlFor="sign-in-code" className="mb-1.5 block text-sm font-semibold text-walnut">Code from the message</label>
            <Input
              id="sign-in-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              autoFocus
              className={cn(fieldStyle, "text-xl font-semibold tracking-[0.3em] tabular-nums md:text-xl")}
            />
            <Button type="submit" variant="cta" size="xl" disabled={busy || code.length < 6} className="mt-5 w-full">
              {busy ? <><Loader2 className="animate-spin" /> {pressed === "resend" ? "Sending…" : "Checking…"}</> : "Sign in"}
            </Button>
            <div className="flex flex-wrap justify-between gap-x-4">
              <TextButton disabled={busy} onClick={() => send("resend")}>Send a new code</TextButton>
              <TextButton disabled={busy} onClick={() => { openAuth(); setShowPhone(true); setCode(""); }}>Change the number</TextButton>
            </div>
          </form>
        )}

        {screen === "success" && <CircleCheck className="mt-6 size-9 text-sage" strokeWidth={1.5} aria-hidden="true" />}

        {/* Last, so the focus starts at the way to sign in. */}
        <DialogClose render={<Button variant="ghost" size="icon-touch" className="absolute right-3 top-3 sm:right-5 sm:top-5" />} aria-label="Close"><X /></DialogClose>
      </DialogContent>
    </Dialog>
  );
}

function TextButton(props: React.ComponentProps<"button">) {
  return <button type="button" className="mt-2 h-11 text-sm font-semibold text-terracotta underline underline-offset-4 disabled:opacity-50" {...props} />;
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
