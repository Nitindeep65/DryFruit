import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./auth-context";

// Generate or retrieve session ID for anonymous users
function getSessionId(): string {
  if (typeof window === "undefined") return "";
  
  let sessionId = sessionStorage.getItem("valleynuts_session_id");
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem("valleynuts_session_id", sessionId);
  }
  return sessionId;
}

type EventType = "view" | "add_to_cart" | "purchase" | "wishlist" | "remove_from_cart";

interface TrackEventParams {
  eventType: EventType;
  productId: string | number;
  variantId?: string | number;
  quantity?: number;
  metadata?: Record<string, any>;
}

export function useTracking() {
  const { user } = useAuth();
  const [sessionId, setSessionId] = useState<string>("");

  useEffect(() => {
    setSessionId(getSessionId());
  }, []);

  const trackEvent = useCallback(
    async (params: TrackEventParams) => {
      try {
        const { eventType, productId, variantId, quantity = 1, metadata } = params;

        // Don't track if neither userId nor sessionId available
        if (!user?.uid && !sessionId) {
          console.warn("Cannot track event: no user or session ID");
          return;
        }

        const payload = {
          userId: user?.uid || null,
          sessionId: sessionId || null,
          eventType,
          productId: typeof productId === "string" ? parseInt(productId) : productId,
          variantId: variantId ? (typeof variantId === "string" ? parseInt(variantId) : variantId) : null,
          quantity,
          metadata: metadata || {},
        };

        const response = await fetch("/api/events/track", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          console.error("Failed to track event:", await response.text());
        }
      } catch (error) {
        console.error("Error tracking event:", error);
      }
    },
    [user, sessionId]
  );

  // Convenience methods
  const trackView = useCallback(
    (productId: string | number, metadata?: Record<string, any>) => {
      return trackEvent({ eventType: "view", productId, metadata });
    },
    [trackEvent]
  );

  const trackAddToCart = useCallback(
    (productId: string | number, variantId?: string | number, quantity?: number, metadata?: Record<string, any>) => {
      return trackEvent({ eventType: "add_to_cart", productId, variantId, quantity, metadata });
    },
    [trackEvent]
  );

  const trackPurchase = useCallback(
    (productId: string | number, variantId?: string | number, quantity?: number, metadata?: Record<string, any>) => {
      return trackEvent({ eventType: "purchase", productId, variantId, quantity, metadata });
    },
    [trackEvent]
  );

  const trackWishlist = useCallback(
    (productId: string | number, metadata?: Record<string, any>) => {
      return trackEvent({ eventType: "wishlist", productId, metadata });
    },
    [trackEvent]
  );

  return {
    trackEvent,
    trackView,
    trackAddToCart,
    trackPurchase,
    trackWishlist,
  };
}
