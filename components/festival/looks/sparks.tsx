import type { CSSProperties } from "react";
import css from "../festival.module.css";
import { spread } from "./parts";

/** Lohri: sparks that rise from the fire in the picture. */
export function Sparks() {
  return Array.from({ length: 30 }, (_, i) => (
    <span
      key={i}
      className={`absolute rounded-full bg-[#FFB64A] ${css.rise} ${i % 2 ? "max-lg:hidden" : ""}`}
      style={{
        left: `${46 + spread(i, 17.3, 50)}%`, bottom: `${18 + spread(i, 13.7, 44)}%`, width: 2 + (i % 3) * 1.2, height: 2 + (i % 3) * 1.2,
        animationDuration: `${5 + spread(i, 1.9, 5)}s`, animationDelay: `${-spread(i, 1.3, 10)}s`,
        "--drift": `${spread(i, 2.3, 9) - 6}rem`, "--rest": spread(i, 29, 100),
      } as CSSProperties}
    />
  ));
}
