"use client";

import dynamic from "next/dynamic";

const AuthModal = dynamic(() => import("@/components/auth-modal").then((mod) => mod.AuthModal), {
  ssr: false,
});

const CookieConsent = dynamic(() => import("@/components/cookie-consent").then((mod) => mod.CookieConsent), {
  ssr: false,
});

export function RootOverlays() {
  return (
    <>
      <AuthModal />
      <CookieConsent />
    </>
  );
}
