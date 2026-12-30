import { useEffect, useRef } from "react";

const EVERY_MS = 60_000;
/** When nobody has touched the page for this long, it rests, so that the database can rest too. */
const REST_AFTER_MS = 10 * 60_000;
const LOOK_EVERY_MS = 5000;
const SIGNS_OF_LIFE = ["pointermove", "pointerdown", "keydown", "scroll", "focus"] as const;

/** Calls `load` once a minute while the owner is at the page, and when they come back to it. */
export function useFresh(load: () => unknown) {
  const newest = useRef(load);
  useEffect(() => {
    newest.current = load;
  }, [load]);

  useEffect(() => {
    let loadedAt = Date.now();
    let touchedAt = Date.now();
    const look = () => {
      const now = Date.now();
      if (document.hidden || now - touchedAt > REST_AFTER_MS || now - loadedAt < EVERY_MS) return;
      loadedAt = now;
      newest.current();
    };
    const touch = () => {
      const wasResting = Date.now() - touchedAt > REST_AFTER_MS;
      touchedAt = Date.now();
      if (wasResting) look();
    };
    const onShow = () => {
      if (document.hidden) return;
      touch();
      look();
    };
    const timer = setInterval(look, LOOK_EVERY_MS);
    for (const sign of SIGNS_OF_LIFE) window.addEventListener(sign, touch, { passive: true });
    document.addEventListener("visibilitychange", onShow);
    return () => {
      clearInterval(timer);
      for (const sign of SIGNS_OF_LIFE) window.removeEventListener(sign, touch);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, []);
}
