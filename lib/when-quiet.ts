/** Runs something that can wait: after the page has loaded and the browser has nothing better to do. Returns how to call it off. */
export function whenQuiet(run: () => void) {
  let off = false;
  const start = () => {
    if (off) return;
    // Safari has no requestIdleCallback.
    if ("requestIdleCallback" in window) window.requestIdleCallback(() => off || run(), { timeout: 4000 });
    else setTimeout(() => off || run(), 1500);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
  return () => {
    off = true;
    window.removeEventListener("load", start);
  };
}
