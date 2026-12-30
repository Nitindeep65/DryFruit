import { useEffect, useState } from "react";
import { whenQuiet } from "@/lib/when-quiet";

/**
 * False while the page loads, then true. A first touch or key ends the wait at once. For parts that
 * nobody sees before they press something, such as the cart, so that the page itself comes first.
 */
export function useQuiet() {
  const [quiet, setQuiet] = useState(false);
  useEffect(() => {
    if (quiet) return;
    const now = () => setQuiet(true);
    const callOff = whenQuiet(now);
    const first = ["pointerdown", "keydown", "pointerover"] as const;
    first.forEach((name) => window.addEventListener(name, now, { once: true, passive: true }));
    return () => {
      callOff();
      first.forEach((name) => window.removeEventListener(name, now));
    };
  }, [quiet]);
  return quiet;
}
