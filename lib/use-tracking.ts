import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./auth-context";

// Generate or retrieve a stable session ID for anonymous users
function getSessionId(): string {
  if (typeof window === "undefined") return "";
  let id = sessionStorage.getItem("valleynuts_session_id");
  if (!id) {
    id = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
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
  const { user } = useAuth();
  const [sessionId, setSessionId] = useState<string>("");

  useEffect(() => {
    setSessionId(getSessionId());
  }, []);

  const trackEvent = useCallback(
    async (params: TrackEventParams) => {
      if (!sessionId && !user?.uid) return; // nothing to identify the user

      const { eventType, productSlug, variantId, quantity = 1, metadata } = params;

      try {
        await fetch("/api/events/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user?.uid || null,
            sessionId: sessionId || null,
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
    [user, sessionId]
  );

  const trackView = useCallback(
    (productSlug: string, metadata?: Record<string, unknown>) =>
      trackEvent({ eventType: "view", productSlug, metadata }),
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
