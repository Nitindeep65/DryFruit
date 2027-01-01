import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import css from "../festival.module.css";

/** Even, but not regular: the same numbers on the server and in the browser. */
export const spread = (index: number, step: number, range: number) => (index * step) % range;
/** Points over an area, in percent, that never line up. */
export const scatter = (index: number): [x: number, y: number] => [((index + 1) * 75.4878) % 100, ((index + 1) * 56.984) % 100];

/** Small things that fall: snow, petals, gold paper. A phone gets half of them. */
export function Falling({ count, children, slow = 1 }: { count: number; slow?: number; children: (index: number) => ReactNode }) {
  return Array.from({ length: count }, (_, index) => (
    <span
      key={index}
      className={cn("absolute top-0", css.fall, index % 2 === 1 && "max-sm:hidden")}
      style={{
        left: `${spread(index, 38.2, 100)}%`,
        animationDuration: `${(9 + spread(index, 5.3, 8)) * slow}s`,
        animationDelay: `${-spread(index, 3.7, 17) * slow}s`,
        "--drift": `${spread(index, 1.7, 6) - 3}rem`,
        "--turn": `${spread(index, 97, 360) - 180}deg`,
        "--rest": `${spread(index, 23.6, 88)}%`,
      } as CSSProperties}
    >
      {children(index)}
    </span>
  ));
}

// Only the first drawings use these two (see index.tsx).

/** One drawing repeated along the top edge, like a string of flags. On phones and tablets it is smaller. */
export function Garland({ width, children }: { width: number; children: (index: number) => ReactNode }) {
  return (
    <div className="absolute inset-x-0 top-0 flex overflow-hidden">
      {Array.from({ length: Math.ceil(2560 / width) }, (_, index) => (
        <div key={index} className="w-[calc(var(--w)*0.72)] shrink-0 lg:w-(--w)" style={{ "--w": `${width}px` } as CSSProperties}>{children(index)}</div>
      ))}
    </div>
  );
}

/** Something on a cord from the top edge. */
export function Hanging({ at, cord, size, delay = 0, colour, className, children }: {
  at: string; cord: string; size: string; delay?: number; colour: string; className?: string; children: ReactNode;
}) {
  return (
    <div className={cn("absolute top-0 flex flex-col items-center", css.sway, className)} style={{ left: at, width: size, animationDelay: `${-delay}s` }}>
      <span className="w-px" style={{ height: cord, background: colour }} />
      {children}
    </div>
  );
}
