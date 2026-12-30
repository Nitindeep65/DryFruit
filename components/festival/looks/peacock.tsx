import { cn } from "@/lib/utils";
import css from "../festival.module.css";

function Feather({ className, turn }: { className: string; turn: number }) {
  return (
    <div className={cn("absolute", className)} style={{ transform: `rotate(${turn}deg)` }}>
      <svg viewBox="0 0 120 420" className={cn("w-full", css.sway)} style={{ transformOrigin: "50% 100%" }} fill="none">
        <path d="M60 420C58 320 58 200 60 110" stroke="#C9A24A" strokeWidth="2.5" />
        {Array.from({ length: 26 }, (_, i) => {
          const y = 130 + i * 10.5, w = 44 - i * 1.2;
          return <path key={i} d={`M60 ${y}q-${w * 0.6}-6-${w}-26M60 ${y}q${w * 0.6}-6 ${w}-26`} stroke={i % 2 ? "#2F8C6E" : "#6FB08A"} strokeWidth="1.5" opacity=".85" />;
        })}
        <path d="M60 6c40 24 54 62 40 96-8 20-24 32-40 36-16-4-32-16-40-36C6 68 20 30 60 6Z" fill="#2F8C6E" />
        <path d="M60 28c28 16 38 44 28 68-6 14-16 22-28 26-12-4-22-12-28-26-10-24 0-52 28-68Z" fill="#C9A24A" />
        <path d="M60 46c20 12 26 32 20 48-4 10-12 16-20 18-8-2-16-8-20-18-6-16 0-36 20-48Z" fill="#1E8FA0" />
        <path d="M60 64c10 0 17 10 14 21-2 9-8 14-14 15-6-1-12-6-14-15-3-11 4-21 14-21Z" fill="#14264F" />
      </svg>
    </div>
  );
}

/** Janmashtami: peacock feathers. */
export function Peacock() {
  return (
    <>
      {/* On phones only the eyes of the feathers, along the top. */}
      {["right-3 rotate-6", "right-16 -rotate-6", "right-29 -rotate-12 max-sm:hidden"].map((at) => (
        <div key={at} className={cn("absolute top-1 h-24 w-12 overflow-hidden [mask-image:linear-gradient(black_55%,transparent)] lg:hidden", at)}><Feather className="inset-x-0 top-0" turn={0} /></div>
      ))}
      <Feather className="-bottom-12 left-[42%] w-28 max-lg:hidden" turn={-6} />
      <Feather className="-bottom-16 -right-1 w-28 max-lg:hidden" turn={14} />
    </>
  );
}
