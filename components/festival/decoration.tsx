"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import css from "./festival.module.css";

/** What moves behind the words. A button stops it: falling snow disturbs some people when they read. `className` hides both where nothing moves. */
export function Decoration({ className, children }: { className?: string; children: React.ReactNode }) {
  const [still, setStill] = useState(false);
  const Icon = still ? Play : Pause;
  return (
    <>
      <div aria-hidden="true" data-still={still || undefined} className={cn(css.moves, "pointer-events-none absolute inset-0 z-10 overflow-hidden", className)}>{children}</div>
      {/* In the corner, away from the dot of the last bowl. */}
      <button
        type="button"
        onClick={() => setStill(!still)}
        aria-label={still ? "Start the movement" : "Stop the movement"}
        className={cn("absolute bottom-1 right-1 z-30 grid size-11 place-items-center rounded-full text-walnut motion-reduce:hidden xl:bottom-5 xl:right-6", className)}
      >
        <span className="grid size-8 place-items-center rounded-full bg-cream/85"><Icon className="size-3.5" fill="currentColor" strokeWidth={0} /></span>
      </button>
    </>
  );
}
