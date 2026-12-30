import { visitorAddress } from "@/lib/visitor-address";

/**
 * Stops one computer from flooding a route that anyone may use. The address is only compared in memory
 * and forgotten within a minute. Each copy of the site counts for itself, so this is a brake, not a wall.
 */
let minute = 0;
const calls = new Map<string, number>();

/** Counts this call. True when the address has made more than `most` of them in this minute. */
export function isTooMany(what: string, headers: Headers, most: number) {
  const now = Math.floor(Date.now() / 60_000);
  if (now !== minute) {
    minute = now;
    calls.clear();
  }
  const key = `${what} ${visitorAddress(headers)}`;
  const count = (calls.get(key) ?? 0) + 1;
  calls.set(key, count);
  return count > most;
}
