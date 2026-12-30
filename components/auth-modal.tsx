"use client";

import { useState } from "react";
import { CircleCheck, Loader2, X } from "lucide-react";
import { GoogleSignIn, SignInError, SignInTerms } from "@/components/site/google-sign-in";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

/** Off since before the redesign. True shows "Continue with your mobile number"; Firebase then needs phone sign-in. */
const PHONE_SIGN_IN: boolean = false;

const fieldStyle = "h-12 border-walnut/50 bg-card px-3.5 text-base text-walnut md:text-base focus-visible:border-walnut";

export function AuthModal() {
  const { isAuthOpen, authStep, openAuth, closeAuth, sendOtp, verifyOtp, clearAuthError } = useAuth();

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

        <SignInError className="mt-4" />

        {screen === "choose" && (
          <div className="mt-6 space-y-3">
            <GoogleSignIn onPress={() => setPressed("google")} />
            {PHONE_SIGN_IN && (
              <Button variant="quiet" size="xl" disabled={busy} onClick={() => { clearAuthError(); setShowPhone(true); }} className="w-full bg-card">
                Continue with your mobile number
              </Button>
            )}
            <SignInTerms onLeave={closeAuth} className="pt-2" />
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
