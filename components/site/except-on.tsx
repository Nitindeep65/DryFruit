"use client";

import { usePathname } from "next/navigation";

/** Shows its content on every page but those under `path`, which get `instead`. */
export function ExceptOn({ path, instead, children }: { path: string; instead: React.ReactNode; children: React.ReactNode }) {
  return usePathname().startsWith(path) ? instead : children;
}
