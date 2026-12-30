import { cn } from "@/lib/utils";
import css from "../festival.module.css";

const kites = [
  { at: "left-[2%] top-3 lg:left-[1.5%] lg:top-6", size: "w-12 sm:w-16", turn: -18, a: "#C2452D", b: "#F0B64A", wide: true },
  { at: "left-[38%] top-2 sm:left-[44%] lg:top-6", size: "w-14 sm:w-20 lg:w-24", turn: 14, a: "#2F6B52", b: "#F7F0DF", wide: false },
  { at: "right-[27%] top-1 lg:right-[36%] lg:top-0", size: "w-10 sm:w-12", turn: -8, a: "#E58A1F", b: "#7D2A1C", wide: true },
  { at: "right-3 top-4 lg:right-[2%] lg:top-10", size: "w-16 sm:w-20 lg:w-28", turn: 20, a: "#A0322A", b: "#F3D084", wide: false },
];

/** Makar Sankranti: paper kites on their strings. */
export function Kites() {
  return kites.map(({ at, size, turn, a, b, wide }, index) => (
    <div key={at} className={cn("absolute", at, size, wide && "max-sm:hidden", css.float)} style={{ animationDelay: `${-index * 1.7}s`, animationDuration: `${6 + index}s` }}>
      <svg viewBox="0 0 100 190" fill="none" className="w-full overflow-visible" style={{ transform: `rotate(${turn}deg)` }}>
        <path d="M50 96c10 26-16 40-4 62s22 18 12 44" stroke="#6B5B45" strokeWidth="1.5" opacity=".6" />
        <path d="M50 4 96 52 50 100 4 52Z" fill={a} />
        <path d="M50 4 96 52H4Z" fill={b} />
        <path d="M50 26 71 52 50 74 29 52Z" fill={a} />
        <path d="M50 4v96M6 54c26-24 62-24 88 0" stroke="#3D2914" strokeWidth="1.5" opacity=".55" />
        <path d="m50 96-13 22h26Z" fill={b} />
        {[132, 152, 172].map((y, i) => <path key={y} d={`M${46 + i * 5} ${y}l-8-6v12Zm0 0 8-6v12Z`} fill={i % 2 ? a : b} />)}
      </svg>
    </div>
  ));
}
