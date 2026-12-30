import { create } from "zustand";
import type { Stage } from "@/lib/order-stage";

/** How many orders wait to be packed or sent: the number beside "Orders" in the menu. The orders page keeps it up to date. */
export const useToPack = create<{ toPack: number; take: (counts: Record<Stage, number>) => void }>((set) => ({
  toPack: 0,
  take: (counts) => set({ toPack: counts.new + counts.processing }),
}));
