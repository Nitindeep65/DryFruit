"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import css from "./festival.module.css";

/** The layer behind the words. When it moves, a button stops it: falling snow disturbs some people when they read. */
export function Decoration({ moves, children }: { moves: boolean; children: React.ReactNode }) {
  const [still, setStill] = useState(false);
  const Icon = still ? Play : Pause;
  return (
    <>
      <div aria-hidden="true" data-still={still || undefined} className={`${css.moves} pointer-events-none absolute inset-0 z-10 overflow-hidden`}>{children}</div>
      {moves && (
        <button
          type="button"
          onClick={() => setStill(!still)}
          aria-label={still ? "Start the movement" : "Stop the movement"}
          className="absolute bottom-3 right-3 z-30 grid size-11 place-items-center rounded-full text-walnut motion-reduce:hidden lg:bottom-5 lg:right-6"
        >
          <span className="grid size-8 place-items-center rounded-full bg-cream/85"><Icon className="size-3.5" fill="currentColor" strokeWidth={0} /></span>
        </button>
      )}
    </>
  );
}
