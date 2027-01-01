import { cn } from "@/lib/utils";
import css from "../festival.module.css";
import { scatter, spread } from "./parts";

/** The nights of Ramadan, Eid, Herath and Karwa Chauth. `still` for the foot of the page, where nothing loops. */
export function Stars({ count = 34, still }: { count?: number; still?: boolean }) {
  return Array.from({ length: count }, (_, i) => scatter(i)).map(([x, y], i) => (
    <svg
      key={i}
      viewBox="-10 -10 20 20"
      className={cn("absolute", !still && css.twinkle, i % 2 === 1 && "max-lg:hidden")}
      style={{ left: `${x}%`, top: `${y * (still ? 0.7 : 0.94)}%`, width: 5 + spread(i, 5.3, i % 5 === 0 ? 15 : 6), animationDelay: `${-i * 0.7}s`, animationDuration: `${2.4 + spread(i, 0.9, 2.6)}s`, opacity: still ? 0.5 + (i % 4) * 0.14 : undefined }}
      fill="#FFF1CF"
    >
      <path d="M0-10C.8-2.4 2.4-.8 10 0 2.4.8.8 2.4 0 10-.8 2.4-2.4.8-10 0-2.4-.8-.8-2.4 0-10Z" />
    </svg>
  ));
}
