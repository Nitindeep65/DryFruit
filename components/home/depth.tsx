"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import css from "./home.module.css";

/**
 * Gives the picture at the top some depth: it turns a little towards the mouse, and what falls in front of
 * it moves more (--look-x and --look-y, from -0.5 to 0.5). Not on phones, and not for people who want less movement.
 */
export function Depth({ className, children }: { className?: string; children: React.ReactNode }) {
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const area = scene.current?.closest("section");
    if (!area || !matchMedia("(hover: hover) and (min-width: 64rem) and (prefers-reduced-motion: no-preference)").matches) return;
    const look = (x: number, y: number) => {
      area.style.setProperty("--look-x", x.toFixed(3));
      area.style.setProperty("--look-y", y.toFixed(3));
    };
    const move = (event: PointerEvent) => {
      const { left, top, width, height } = area.getBoundingClientRect();
      look(0.5 - (event.clientX - left) / width, 0.5 - (event.clientY - top) / height);
    };
    const leave = () => look(0, 0);
    area.addEventListener("pointermove", move, { passive: true });
    area.addEventListener("pointerleave", leave);
    return () => {
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  }, []);
  return <div ref={scene} className={cn(css.depth, className)}>{children}</div>;
}
