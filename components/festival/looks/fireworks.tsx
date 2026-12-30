import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import css from "../festival.module.css";

/** left, top, width in rem, start in seconds, rays, and if it is only for wide screens. On phones all are small and at the top. */
const shows = [
  { left: "3%", top: "-6%", size: 9, wait: 1.6, rays: 20, colour: "#E7BE7E", wide: true },
  { left: "36%", top: "2%", size: 13, wait: 0, rays: 28, colour: "#F6E3BC", wide: false },
  { left: "54%", top: "-10%", size: 9, wait: 2.9, rays: 22, colour: "#E2894E", wide: true },
  { left: "76%", top: "-4%", size: 12, wait: 3.8, rays: 26, colour: "#E7BE7E", wide: false },
];

/** New Year: slow bursts of gold in the upper part of the night. */
export function Fireworks() {
  return shows.map(({ left, top, size, wait, rays, colour, wide }) => (
    <svg
      key={left}
      viewBox="-50 -50 100 100"
      className={cn("absolute top-1 size-22 lg:top-(--top) lg:size-(--size)", css.burst, wide && "max-lg:hidden")}
      style={{ left, "--top": top, "--size": `${size}rem`, animationDelay: `${-wait}s` } as CSSProperties}
      fill="none" stroke={colour} strokeLinecap="round"
    >
      {Array.from({ length: rays }, (_, i) => {
        const long = i % 2 === 0 ? 46 : 33;
        return (
          <g key={i} transform={`rotate(${(360 / rays) * i})`}>
            <path d={`M0-12V-${long - 6}`} strokeWidth=".9" opacity=".75" />
            <circle cy={-long} r={i % 2 === 0 ? 1.4 : 1} fill={colour} stroke="none" />
            {i % 2 === 0 && <circle cy={-long + 21} cx="3.2" r=".7" fill="#fff" stroke="none" opacity=".8" />}
          </g>
        );
      })}
    </svg>
  ));
}
