import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Valley } from "@/components/site/valley";
import { stripOf, type Festival } from "@/lib/festivals";
import type { FestivalSky } from "@/lib/festivals/types";
import { cn } from "@/lib/utils";
import css from "./festival.module.css";
import { scatter } from "./looks/parts";
import { Stars } from "./looks/stars";

/** Something in the sky or on the hills: its middle from the left, its top or its foot, and its width, all in percent of the page. */
type Place = [x: number, y: number, width: number, turn?: number];
/** Grows with the page up to a width of 1440px, like the hills. */
const wide = (width: number) => `min(${width}vw, ${width * 0.9}rem)`;

function At({ place: [x, y, width, turn = 0], stands, index = 0, move, children }: { place: Place; stands?: boolean; index?: number; move?: string; children: ReactNode }) {
  return (
    <span className="absolute -translate-x-1/2" style={{ left: `${x}%`, [stands ? "bottom" : "top"]: `${y}%`, width: wide(width) }}>
      {/* Each one a little after the last. */}
      <span className={cn("block", move)} style={{ animationRange: `entry ${12 + index * 7}% entry ${62 + index * 7}%` } as CSSProperties}>
        <span className="block" style={{ rotate: `${turn}deg` }}>{children}</span>
      </span>
    </span>
  );
}

/** These files are small already. */
const Picture = ({ src }: { src: string }) => <Image src={src} alt="" width={256} height={256} unoptimized className="aspect-square w-full" />;
const Glow = ({ place, colour }: { place: Place; colour: string }) => <At place={place}><span className="block aspect-square rounded-full" style={{ background: `radial-gradient(closest-side, ${colour}, transparent)` }} /></At>;

const Fir = () => (
  <svg viewBox="0 0 40 66" className="w-full">
    <path d="M17 52h6v14h-6Z" fill="#5B3F2A" /><path d="M20 0 31 20 25 19 35 37 28 36 39 54H1L12 36 5 37 15 19 9 20Z" fill="#2F5745" />
    <path d="m20 0 7 13-4-2-3 4-3-4-4 2ZM15 19l-6 11 5-2 4 4 5-5 5 4-3-12-5 2ZM12 36 4 49l6-2 5 4 6-5 6 4 7-2-6-12-8 3Z" fill="#fff" />
  </svg>
);
const AlmondTree = () => (
  <svg viewBox="0 0 60 60" className="w-full">
    <path d="M30 60c0-14-9-17-14-26m14 26c0-16 9-18 14-27M30 60V28" fill="none" stroke="#6E4A36" strokeWidth="3" strokeLinecap="round" />
    <g fill="#EFAEBE"><circle cx="16" cy="29" r="12" /><circle cx="44" cy="28" r="12" /><circle cx="30" cy="18" r="14" /></g>
    <g fill="#FBDDE3"><circle cx="13" cy="25" r="7" /><circle cx="27" cy="12" r="8" /><circle cx="46" cy="22" r="7" /><circle cx="34" cy="27" r="7" /></g>
  </svg>
);

const mark = (name: string) => `/festivals/ornaments/${name}-mark.webp`;
const fireworks: [kind: string, place: Place][] = [["gold", [16, 10, 29]], ["blue", [36, 1, 17]], ["rose", [55, 9, 24]], ["gold", [79, 3, 27]], ["blue", [96, 20, 15]]];
const powder: [kind: string, place: Place][] = [["pink", [16, 12, 36]], ["yellow", [40, 2, 32]], ["green", [63, 12, 33]], ["violet", [87, 3, 34]]];
const kites: Place[] = [[12, 24, 9, -10], [27, 40, 5, 8], [43, 18, 7, 4], [62, 30, 5.5, -8], [76, 14, 11, 12], [92, 38, 6, -4]];

/** What each sky holds behind the hills, and what stands on them. */
const SKIES: Record<FestivalSky, { behind?: ReactNode; onHills?: ReactNode }> = {
  fireworks: { behind: fireworks.map(([kind, place], i) => <At key={place[0]} place={place} index={i} move={css.opens}><Picture src={`/festivals/firework-${kind}.webp`} /></At>) },
  powder: { behind: powder.map(([kind, place], i) => <At key={kind} place={place} index={i} move={css.opens}><Picture src={`/festivals/powder-${kind}.webp`} /></At>) },
  kites: {
    behind: kites.map((place, i) => (
      <At key={place[0]} place={place} index={i} move={css.climbs}>
        <span className="festival-mark block aspect-square w-full" />
        <svg viewBox="0 0 60 260" fill="none" className="absolute left-1/2 top-[88%] w-full overflow-visible"><path d="M0 0c12 60-22 90 4 150s-14 70 2 110" stroke="#6B5B45" strokeWidth="1.2" opacity=".55" /></svg>
      </At>
    )),
  },
  crescent: { behind: <><Glow place={[80, 4, 34]} colour="#F4DDAE33" /><At place={[80, 20, 13, -6]} move={css.climbs}><Picture src={mark("eid")} /></At></> },
  "full-moon": {
    behind: (
      <>
        <Glow place={[80, 0, 44]} colour="#F3D9A455" />
        <At place={[80, 13, 14.5]} move={css.climbs}>
          <svg viewBox="0 0 100 100" className="w-full"><circle cx="50" cy="50" r="50" fill="#F8EACB" /><g fill="#E9D5A8"><circle cx="33" cy="33" r="9" /><circle cx="64" cy="24" r="5" /><circle cx="70" cy="52" r="11" /><circle cx="26" cy="60" r="5" /></g></svg>
        </At>
      </>
    ),
  },
  sun: { behind: <><Glow place={[50, 0, 84]} colour="#FFDF8ACC" /><At place={[50, 22, 28]} move={css.climbs}><span className="block aspect-square rounded-full bg-[#FFC744]" /></At></> },
  snow: {
    behind: (
      <div className={cn("absolute inset-x-0 -top-1/4 bottom-0", css.sinks)}>
        {Array.from({ length: 90 }, (_, i) => scatter(i)).map(([x, y], i) => <span key={i} className="absolute aspect-square rounded-full bg-white" style={{ left: `${x}%`, top: `${y}%`, width: 3 + ((i * 2.3) % 6), opacity: 0.7 + (i % 3) * 0.15 }} />)}
      </div>
    ),
    onHills: ([[5, 22, 4.6], [10, 24, 6.4], [15.5, 23, 3.8], [38, 14, 4.2], [71, 20, 5], [76, 22, 7], [81.5, 21, 4.4], [94, 15, 5.4]] as Place[]).map((place) => <At key={place[0]} place={place} stands><Fir /></At>),
  },
  fire: { behind: <Glow place={[22, 8, 74]} colour="#F0801E80" />, onHills: <><At place={[22, 12, 14]} stands><Picture src={mark("lohri")} /></At></> },
  lamps: {
    behind: <Glow place={[50, 20, 100]} colour="#F6A81C4D" />,
    onHills: ([[5, 14, 5.4], [14.5, 18, 7], [24.5, 14, 5.4], [35, 7, 6.4], [46, 4, 7.4], [57, 7, 6], [67.5, 17, 7], [77, 20, 5.6], [86, 15, 7], [95.5, 10, 5.4]] as Place[]).map((place) => <At key={place[0]} place={place} stands><Picture src={mark("diwali")} /></At>),
  },
  blossom: {
    behind: <Glow place={[50, 6, 80]} colour="#FFF6F2" />,
    onHills: ([[6, 17, 9], [15, 20, 12], [25, 15, 8], [44, 9, 7], [66, 16, 9], [75, 20, 12.5], [86, 17, 8], [95, 14, 10]] as Place[]).map((place) => <At key={place[0]} place={place} stands><AlmondTree /></At>),
  },
};

/** The sky near the horizon: the same colour with more light on it, but never glaring. */
function horizonOf(ground: string) {
  const parts = [1, 3, 5].map((at) => parseInt(ground.slice(at, at + 2), 16));
  const light = Math.max(1, Math.min(2.1, 140 / Math.max(...parts)));
  return `rgb(${parts.map((part) => Math.round(part * light)).join(" ")})`;
}
const mixed = (colour: string, part: number) => `color-mix(in srgb, ${colour} ${part}%, var(--festival-ground))`;
const HILLS: Record<"night" | "snow" | "day", [string, string, string]> = {
  night: [mixed("#8FA07C", 34), mixed("#56704A", 38), mixed("#1C2817", 72)],
  snow: ["#E6EDF4", "#D2DDE8", "#F8FAFC"],
  day: ["#8C9A79", "#5F7A52", "var(--deodar)"],
};

/** The end of every page while a festival runs: its evening, or its morning, over the hills of the valley. Nothing in it loops. */
export function FestivalHorizon({ festival }: { festival: Festival }) {
  const { sky, colours } = festival;
  const night = colours.words === "light";
  const kinds = sky.map((kind) => ({ kind, ...SKIES[kind] }));
  return (
    <div aria-hidden="true" className="relative isolate h-[52vw] max-h-[44rem] select-none overflow-clip sm:h-[44vw]" style={{ background: `linear-gradient(var(--festival-ground) 25%, ${night ? horizonOf(colours.ground) : mixed("var(--festival-accent)", 12)} 85%)` }}>
      {night && <Stars count={44} still />}
      {kinds.map(({ kind, behind }) => <div key={kind} className="absolute inset-0">{behind}</div>)}
      <div className="absolute inset-x-0 bottom-0">
        <Valley colours={{ name: night ? colours.accent : stripOf(festival), hills: HILLS[night ? "night" : sky.includes("snow") ? "snow" : "day"] }}>
          {kinds.map(({ kind, onHills }) => onHills && <div key={kind} className="absolute inset-0">{onHills}</div>)}
        </Valley>
      </div>
      <div className="garland absolute inset-x-0 top-0" />
    </div>
  );
}
