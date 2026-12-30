import { todayInIndia } from "@/lib/festivals";
import { addCounts, forgetBefore, forgetCount } from "@/lib/persistence/counters";
import { safeError } from "@/lib/safe-error";

/**
 * Slows down password guessing: 10 tries in 15 minutes for each network address. The sign-in page is
 * open to the whole internet, so this and the password are what protects the admin area.
 *
 * Counted twice. In memory, which also stops many guesses at the same moment, and in the database,
 * because the host runs several copies of the site and each has its own memory.
 */
const MAX_TRIES = 10;
const WINDOW_MS = 15 * 60 * 1000;
/** So many addresses in one period are not the owner. */
const MANY_ADDRESSES = 30;
const tries = new Map<string, number>();

/** Counts one try. `id` stands for the address and must not be readable, because it is stored until the first try of another day. */
export async function countTry(id: string): Promise<{ allowed: boolean; forget: () => Promise<void> }> {
  const period = Math.floor(Date.now() / WINDOW_MS);
  const name = `${period}:${id}`;
  for (const key of tries.keys()) if (!key.startsWith(`${period}:`)) tries.delete(key);

  // No "await" before this is saved: otherwise many tries at once would all count as the first.
  const soFar = (tries.get(name) ?? 0) + 1;
  tries.set(name, soFar);
  // Only told in the host's log: a limit for everybody together would let a stranger lock the owner out.
  if (soFar === 1 && tries.size % MANY_ADDRESSES === 0) console.warn(`[Admin] Somebody may be guessing the password: tries from ${tries.size} addresses in 15 minutes.`);
  const day = todayInIndia();
  const forget = async () => {
    tries.delete(name);
    await forgetCount(day, "sign-in", name).catch((error) => console.error("[Admin] Could not reset the sign-in tries:", safeError(error)));
  };
  if (soFar > MAX_TRIES) return { allowed: false, forget };

  try {
    const [total] = await addCounts(day, [{ kind: "sign-in", name, count: 1 }]);
    if (total.count === 1) await forgetBefore(day, "sign-in");
    return { allowed: total.count <= MAX_TRIES, forget };
  } catch (error) {
    // A database fault must not lock the owner out. The count in memory still holds.
    console.error("[Admin] Could not save the sign-in tries:", safeError(error));
    return { allowed: true, forget };
  }
}
