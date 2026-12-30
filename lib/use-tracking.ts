import { useCallback } from "react";

/** Where the cookie banner keeps the answer: "all", "essential" or "dismissed". */
export const COOKIE_KEY = "df_cookie_consent";

const CONSENT_EVENT = "df-cookie-consent";

/** The visitor's answer, for `useSyncExternalStore`. Follows the banner in this tab and in others. */
export const cookieConsent = {
  subscribe(onChange: () => void) {
    window.addEventListener(CONSENT_EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(CONSENT_EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  },
  get: () => localStorage.getItem(COOKIE_KEY),
  set(answer: "all" | "essential") {
    localStorage.setItem(COOKIE_KEY, answer);
    window.dispatchEvent(new Event(CONSENT_EVENT));
  },
};

const newId = () => `session_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

/** One number for the visit, but only after "Accept All". Otherwise each event gets its own, so that they cannot be put together. */
function getSessionId(): string {
  if (localStorage.getItem(COOKIE_KEY) !== "all") return newId();
  let id = sessionStorage.getItem("valleynuts_session_id");
  if (!id) {
    id = newId();
    sessionStorage.setItem("valleynuts_session_id", id);
  }
  return id;
}

type EventType = "view" | "add_to_cart" | "purchase" | "wishlist" | "remove_from_cart";

interface TrackEventParams {
  eventType: EventType;
  /** Pass the product slug (e.g. "kashmiri-walnuts") – the API resolves the DB id */
  productSlug: string;
  variantId?: string | number;
  quantity?: number;
  metadata?: Record<string, unknown>;
}

export function useTracking() {
  const trackEvent = useCallback(
    async (params: TrackEventParams) => {
      const { eventType, productSlug, variantId, quantity = 1, metadata } = params;

      try {
        await fetch("/api/events/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: getSessionId(),
            eventType,
            productSlug,
            variantId: variantId ?? null,
            quantity,
            metadata: metadata ?? {},
          }),
        });
      } catch {
        // Tracking errors are non-critical – swallow silently
      }
    },
    []
  );

  /** Browsing is recorded only after "Accept All" in the cookie banner. */
  const trackView = useCallback(
    async (productSlug: string, metadata?: Record<string, unknown>) => {
      if (localStorage.getItem(COOKIE_KEY) === "all") await trackEvent({ eventType: "view", productSlug, metadata });
    },
    [trackEvent]
  );

  const trackAddToCart = useCallback(
    (productSlug: string, variantId?: string | number, quantity?: number, metadata?: Record<string, unknown>) =>
      trackEvent({ eventType: "add_to_cart", productSlug, variantId, quantity, metadata }),
    [trackEvent]
  );

  const trackPurchase = useCallback(
    (productSlug: string, variantId?: string | number, quantity?: number, metadata?: Record<string, unknown>) =>
      trackEvent({ eventType: "purchase", productSlug, variantId, quantity, metadata }),
    [trackEvent]
  );

  const trackWishlist = useCallback(
    (productSlug: string, metadata?: Record<string, unknown>) =>
      trackEvent({ eventType: "wishlist", productSlug, metadata }),
    [trackEvent]
  );

  return { trackEvent, trackView, trackAddToCart, trackPurchase, trackWishlist };
}
