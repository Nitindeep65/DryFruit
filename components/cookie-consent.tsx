"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cookieConsent } from "@/lib/use-tracking";

/** Asks once. It sits above the phone bar and stays small, so it never hides the page's main button. */
export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (cookieConsent.get()) return;
    const timer = setTimeout(() => setVisible(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const answer = (value: "all" | "essential") => {
    cookieConsent.set(value);
    setVisible(false);
  };

  if (!visible) return null;
  return (
    <section
      aria-label="Cookies"
      className="fixed inset-x-3 bottom-[calc(var(--phone-bar,0px)+var(--buy-bar,0px)+env(safe-area-inset-bottom)+0.75rem)] z-40 rounded-xl border border-border bg-card p-4 shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-200 sm:left-auto sm:right-6 sm:max-w-sm lg:bottom-[calc(1.5rem+var(--buy-bar,0px)+min(var(--buy-bar,0px),0.75rem))] print:hidden"
    >
      <p className="text-sm leading-relaxed text-walnut">
        We use cookies to keep your cart and, if you agree, to see which pages help shoppers.{" "}
        <Link href="/terms#privacy" className="font-semibold text-terracotta underline underline-offset-4">Privacy</Link>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="quiet" size="touch" onClick={() => answer("essential")}>Essential Only</Button>
        <Button variant="quiet" size="touch" onClick={() => answer("all")}>Accept All</Button>
      </div>
    </section>
  );
}
