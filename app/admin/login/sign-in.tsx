"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Errors = { email?: string; password?: string };

function findErrors(email: string, password: string): Errors {
  const errors: Errors = {};
  if (!/^\S+@\S+$/.test(email.trim())) errors.email = "Write the email address of the admin, like name@email.com.";
  if (!password) errors.password = "Write your password.";
  return errors;
}

const notes = { out: "You are signed out.", ended: "Your sign-in has ended. Please sign in again." };

/** `goTo` is the page that opens afterwards. `isReady` is false while the server has no email and password to compare with. */
export function SignIn({ goTo, isReady, note }: { goTo: string; isReady: boolean; note?: keyof typeof notes }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-sand px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center text-center">
          <Image src="/logo-mark.png" alt="" width={64} height={64} priority className="size-16 rounded-full" />
          <h1 className="mt-4 font-heading text-3xl text-walnut">ValleyNuts admin</h1>
          <p className="mt-1.5 text-base text-muted-foreground">For the owner of the shop</p>
        </div>
        <div className="mt-7 rounded-xl border border-border bg-card p-5 sm:p-7">
          {note && <p role="status" className="mb-5 rounded-lg bg-sage/10 px-3.5 py-3 text-base text-walnut">{notes[note]}</p>}
          {isReady ? <SignInForm goTo={goTo} /> : <SetUpFirst />}
        </div>
        <Link href="/" className="mx-auto mt-5 flex h-11 w-fit items-center gap-1.5 text-base font-semibold text-terracotta underline-offset-4 hover:underline">
          <ArrowLeft className="size-4" /> Back to the shop
        </Link>
      </div>
    </main>
  );
}

function SignInForm({ goTo }: { goTo: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [problem, setProblem] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const signIn = async (event: React.FormEvent) => {
    event.preventDefault();
    const missing = findErrors(email, password);
    setErrors(missing);
    setProblem("");
    if (missing.email || missing.password) return document.getElementById(missing.email ? "email" : "password")?.focus();
    setBusy(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (response.ok && data.success) return location.replace(goTo); // the server has set the cookie
      setProblem(data.error || "Signing in did not work. Please try again.");
    } catch {
      setProblem("There is no connection to the shop. Check the internet and try again.");
    }
    setBusy(false);
  };

  /** What a field needs to show and announce its error. */
  const field = (id: keyof Errors) => ({
    id,
    "aria-required": true,
    "aria-invalid": errors[id] ? true : undefined,
    "aria-describedby": errors[id] ? `${id}-error` : undefined,
    className: "h-12 text-base md:text-base",
  });

  return (
    <form noValidate onSubmit={signIn} className="space-y-5">
      {problem && <p role="alert" className="rounded-lg border border-destructive/40 px-3.5 py-3 text-base text-destructive">{problem}</p>}
      <div className="space-y-2">
        <Label htmlFor="email" className="text-base text-walnut">Email</Label>
        <Input {...field("email")} type="email" autoComplete="username" value={email} onChange={(event) => { setEmail(event.target.value); setErrors({ ...errors, email: undefined }); }} />
        {errors.email && <p id="email-error" className="text-sm text-destructive">{errors.email}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="password" className="text-base text-walnut">Password</Label>
        <div className="relative">
          <Input {...field("password")} type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} className="h-12 pr-13 text-base md:text-base" onChange={(event) => { setPassword(event.target.value); setErrors({ ...errors, password: undefined }); }} />
          <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide the password" : "Show the password"} className="absolute right-0.5 top-0.5 grid size-11 place-items-center rounded-lg text-muted-foreground hover:text-walnut">
            {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        </div>
        {errors.password && <p id="password-error" className="text-sm text-destructive">{errors.password}</p>}
      </div>
      <Button type="submit" variant="cta" size="xl" className="h-13 w-full" disabled={busy}>
        {busy ? <><Loader2 className="animate-spin" /> Signing in…</> : "Sign in"}
      </Button>
      <p className="text-sm leading-relaxed text-muted-foreground">
        You stay signed in on this device for 7 days, or until you press “Sign out”. Forgot the password? It is kept at the host of the
        website, under ADMIN_PASSWORD. Write a new one there and publish the site again.
      </p>
    </form>
  );
}

/** Without an email and a password on the server nobody can sign in, so a form would only disappoint. */
function SetUpFirst() {
  return (
    <div className="text-base leading-relaxed text-walnut">
      <h2 className="text-lg font-semibold">Choose your email and password first</h2>
      <p className="mt-1 text-muted-foreground">Nobody can sign in yet, because the website does not know them. It takes a few minutes, once.</p>
      <ol className="mt-4 list-decimal space-y-2.5 pl-5 marker:font-semibold marker:text-terracotta">
        <li>Open the project at the host of the website, Vercel: Settings, then Environment Variables.</li>
        <li>Add <code className="rounded bg-muted px-1.5 py-0.5 text-sm">ADMIN_EMAIL</code> with the email you want to sign in with.</li>
        <li>Add <code className="rounded bg-muted px-1.5 py-0.5 text-sm">ADMIN_PASSWORD</code> with a long password that you use nowhere else, best 20 characters or more made by a password manager. Shorter than 10 does not work.</li>
        <li>Under Deployments, open the menu of the newest one and press “Redeploy”. Then load this page again.</li>
      </ol>
    </div>
  );
}
