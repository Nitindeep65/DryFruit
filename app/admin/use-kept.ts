import { useEffect, useState } from "react";

/** Signing out loads the whole page again, so nothing of it stays for the next person. */
const kept = new Map<string, unknown>();

/** Like `useState`, but remembers the last answer, so that a page that was open before shows it at once while the newest is on its way. */
export function useKept<T>(name: string) {
  const [value, setValue] = useState<T | null>(() => (kept.get(name) as T | undefined) ?? null);
  useEffect(() => {
    if (value !== null) kept.set(name, value);
  }, [name, value]);
  return [value, setValue] as const;
}
