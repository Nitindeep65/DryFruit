"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { cookieConsent } from "@/lib/use-tracking";

const AuthModal = dynamic(() => import("@/components/auth-modal").then((mod) => mod.AuthModal), {
  ssr: false,
});

const CookieConsent = dynamic(() => import("@/components/cookie-consent").then((mod) => mod.CookieConsent), {
  ssr: false,
});

export function RootOverlays() {
  const consent = useSyncExternalStore(cookieConsent.subscribe, cookieConsent.get, () => null);
  // They are for shoppers. In the admin area they would cover the page.
  if (usePathname().startsWith("/admin")) return null;
  return (
    <>
      <AuthModal />
      <CookieConsent />
      {/* Visits are counted only after "Accept All", as the banner says. */}
      {consent === "all" && <Analytics />}
    </>
  );
}
