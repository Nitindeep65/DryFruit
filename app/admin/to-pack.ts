import { create } from "zustand";
import { isCertain, type Stage } from "@/lib/order-stage";

type ToPack = {
  /** How many orders wait to be packed or sent: the number beside "Orders" in the menu. The orders page keeps it up to date. */
  toPack: number;
  /** How many orders were certain at the last look. More than that means a new one. Null before the first look. */
  certain: number | null;
  take: (counts: Record<Stage, number>) => void;
  /** Takes the counts of the minute's look, and says whether an order has come in. */
  look: (counts: Record<Stage, number>) => boolean;
  /** What the owner does with an order by hand must not be announced as a new one. */
  moved: (from: Stage, to: Stage | null) => void;
};

export const useToPack = create<ToPack>((set, get) => ({
  toPack: 0,
  certain: null,
  take: (counts) => set({ toPack: counts.new + counts.processing }),
  look: (counts) => {
    const before = get().certain;
    // Packing or sending one does not change this number, and an online order counts from when it is paid.
    const certain = (Object.keys(counts) as Stage[]).filter(isCertain).reduce((sum, stage) => sum + counts[stage], 0);
    get().take(counts);
    set({ certain });
    return before !== null && certain > before;
  },
  moved: (from, to) => set(({ certain }) => ({ certain: certain === null ? null : certain - Number(isCertain(from)) + Number(to !== null && isCertain(to)) })),
}));
