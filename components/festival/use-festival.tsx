"use client";

import { createContext, useContext } from "react";
import type { Dressing } from "@/lib/festivals";

const Running = createContext<Dressing | null>(null);

/** Tells every part of the shop which festival is running. Null when there is none. */
export function FestivalProvider({ festival, children }: { festival: Dressing | null; children: React.ReactNode }) {
  return <Running value={festival}>{children}</Running>;
}

export const useFestival = () => useContext(Running);

/** For what opens outside the page's frame, such as the cart: it gets the festival's colours and ornaments too. */
export function useDress() {
  const festival = useFestival();
  return festival ? { "data-festival": "", style: festival.style as React.CSSProperties } : {};
}
