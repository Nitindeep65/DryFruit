import type { Click, Counted, Source, Step } from "@/lib/traffic";

/**
 * Collects what happens on the page and tells the server now and then. Browser only.
 * Nothing is kept on the visitor's device: closing or reloading the page forgets it all.
 */
const SEND_AFTER_MS = 5000;

const nothing = (): Counted => ({ pages: [], steps: [], clicks: {} });
let waiting = nothing();
let timer: ReturnType<typeof setTimeout> | undefined;
const taken = new Set<Step>();
let cameFrom: Source | null = null;

function send() {
  clearTimeout(timer);
  timer = undefined;
  const { from, pages, steps, clicks } = waiting;
  if (!from && !pages.length && !steps.length && !Object.keys(clicks).length) return;
  waiting = nothing();
  // Arrives even when the page is being closed. A lost message only makes the total a little too low.
  navigator.sendBeacon("/api/count", new Blob([JSON.stringify({ from, pages, steps, clicks })], { type: "application/json" }));
}

function soon() {
  timer ??= setTimeout(send, SEND_AFTER_MS);
}

export function countVisit(from: Source) {
  cameFrom = from;
  waiting.from = from;
  soon();
}

/** How this visit began, for the order at the end of it. Null when it is not known, such as after a reload. */
export const visitSource = () => cameFrom;

export function countPage(path: string) {
  waiting.pages.push(path);
  if (waiting.pages.length >= 25) send();
  soon();
}

/** Counts how far this visit got, each step once. `quietly` only remembers it, for a page that is loaded again. */
export function countStep(step: Step, quietly = false) {
  if (taken.has(step)) return;
  taken.add(step);
  if (quietly) return;
  waiting.steps.push(step);
  soon();
}

export function countClick(name: Click) {
  waiting.clicks[name] = (waiting.clicks[name] ?? 0) + 1;
  soon();
}

/** Sends what is waiting when the visitor leaves or looks at something else. */
export function sendWhenLeaving() {
  const onHide = () => {
    if (document.visibilityState === "hidden") send();
  };
  document.addEventListener("visibilitychange", onHide);
  window.addEventListener("pagehide", send);
  return () => {
    document.removeEventListener("visibilitychange", onHide);
    window.removeEventListener("pagehide", send);
  };
}
