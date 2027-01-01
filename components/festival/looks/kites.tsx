import { cn } from "@/lib/utils";
import css from "../festival.module.css";

const kites = [
  { at: "left-[33%] top-[16%] w-10", turn: -14 },
  { at: "max-xl:hidden left-[43%] top-[26%] w-16", turn: 6 },
  { at: "max-xl:hidden left-[2%] bottom-[5%] w-12", turn: 18 },
];

/** Makar Sankranti and Independence Day: a few more kites, far away in the wind. Phones have those of the picture. */
export function Kites() {
  return kites.map(({ at, turn }, index) => (
    <div key={at} className={cn("absolute max-lg:hidden", at, css.float)} style={{ animationDelay: `${-index * 2.3}s`, animationDuration: `${7 + index * 1.5}s` }}>
      <span className="festival-mark aspect-square w-full" style={{ transform: `rotate(${turn}deg)` }} />
      <svg viewBox="0 0 60 90" fill="none" className="absolute left-1/2 top-[92%] w-full overflow-visible"><path d="M0 0c14 26-12 44 6 70 10 14 6 30 26 44" stroke="currentColor" strokeWidth="1" opacity=".35" /></svg>
    </div>
  ));
}
