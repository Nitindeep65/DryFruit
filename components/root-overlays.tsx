"use client";

import { useEffect, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { useAuth } from "@/lib/auth-context";
import { hasFirebase } from "@/lib/firebase-ready";
import { useQuiet } from "@/lib/use-quiet";
import { cookieConsent } from "@/lib/use-tracking";
import { whenQuiet } from "@/lib/when-quiet";

const AuthModal = dynamic(() => import("@/components/auth-modal").then((mod) => mod.AuthModal), {
  ssr: false,
});

const CookieConsent = dynamic(() => import("@/components/cookie-consent").then((mod) => mod.CookieConsent), {
  ssr: false,
});

export function RootOverlays() {
  const consent = useSyncExternalStore(cookieConsent.subscribe, cookieConsent.get, () => null);
  const { isAuthOpen } = useAuth();
  const quiet = useQuiet();
  const inAdmin = usePathname().startsWith("/admin");

  useEffect(() => {
    if (consent !== "all" || inAdmin || !hasFirebase) return;
    return whenQuiet(() => void import("@/lib/firebase-analytics").then(({ startAnalytics }) => startAnalytics()).catch(() => {}));
  }, [consent, inAdmin]);

  // They are for shoppers. In the admin area they would cover the page.
  if (inAdmin) return null;
  return (
    <>
      {(quiet || isAuthOpen) && <AuthModal />}
      {quiet && <CookieConsent />}
      {/* Visits are counted only after "Accept All", as the banner says. */}
      {consent === "all" && <Analytics />}
    </>
  );
}
