import type { CSSProperties } from "react";
import css from "../festival.module.css";
import { spread } from "./parts";

/** Lohri: a fire in the corner, and sparks above the foot of the banner. */
export function Bonfire() {
  return (
    <>
      <span className="absolute -bottom-24 right-[8%] h-80 w-[34rem] max-w-full rounded-[50%] bg-[radial-gradient(closest-side,#F08A2C66,transparent)] lg:right-[14%]" />
      {Array.from({ length: 22 }, (_, i) => (
        <span
          key={i}
          className={`absolute bottom-10 rounded-full bg-[#FFC465] ${css.rise}`}
          style={{
            left: `${52 + spread(i, 7.9, 44)}%`, width: 2 + (i % 3) * 1.5, height: 2 + (i % 3) * 1.5,
            animationDuration: `${4.5 + spread(i, 1.9, 4)}s`, animationDelay: `${-spread(i, 1.3, 8)}s`,
            "--drift": `${spread(i, 2.3, 7) - 3.5}rem`, "--rest": spread(i, 29, 100),
          } as CSSProperties}
        />
      ))}
      <svg viewBox="0 0 260 170" className="absolute right-3 top-3 w-28 sm:w-32 xl:-bottom-2 xl:right-0 xl:top-auto xl:w-40" fill="none">
        <g className={css.flicker}><path d="M130 6c10 34 52 50 52 98 0 34-24 54-52 54s-54-20-54-52c0-26 18-38 26-58 8 10 10 18 10 28 12-20 20-42 18-70Z" fill="#E2571E" /></g>
        <g className={css.flicker} style={{ animationDelay: "-.8s" }}><path d="M134 48c4 24 30 36 30 66 0 26-16 42-35 42s-36-14-36-38c0-20 14-28 18-44 7 8 8 14 8 20 9-12 15-26 15-46Z" fill="#F6962B" /></g>
        <g className={css.flicker} style={{ animationDelay: "-1.3s" }}><path d="M131 92c2 14 17 22 17 40 0 16-9 24-19 24s-20-9-20-24c0-12 8-17 11-27 4 5 5 9 5 13 4-7 6-15 6-26Z" fill="#FFE08A" /></g>
        <g strokeLinecap="round" strokeWidth="15"><path d="M52 160 188 132" stroke="#5B2F18" /><path d="M74 130 214 162" stroke="#7A4122" /><path d="M96 164h84" stroke="#4A2412" /></g>
        <g fill="#C98B55"><circle cx="188" cy="132" r="5" /><circle cx="74" cy="130" r="5" /></g>
      </svg>
    </>
  );
}
