import css from "../festival.module.css";
import { Hanging } from "./parts";

function Lantern({ metal, glow = "#FFC766" }: { metal: string; glow?: string }) {
  return (
    <svg viewBox="0 0 60 104" className="w-full overflow-visible">
      <circle cx="30" cy="58" r="44" fill={glow} opacity=".14" />
      <g fill="none" stroke={metal} strokeWidth="2"><circle cx="30" cy="5" r="4" /></g>
      <path d="M30 9c5 5 13 8 15 19H15C17 17 25 14 30 9Z" fill={metal} />
      <path d="M11 28h38l-3 6H14Z" fill={metal} />
      <path d="M15 34h30l5 22-7 26H17l-7-26Z" fill={glow} className={css.twinkle} />
      <g fill="none" stroke={metal} strokeWidth="1.8" strokeLinejoin="round">
        <path d="M15 34h30l5 22-7 26H17l-7-26Z" /><path d="M25 34 22 56l4 26M35 34l3 22-4 26M10 56h40" />
        <path d="m30 40 5 8-5 8-5-8Zm0 20 5 8-5 8-5-8Z" />
      </g>
      <path d="M14 82h32l-4 8H18Zm6 8h20l-3 5H23Z" fill={metal} />
      <path d="M30 95v7" stroke={metal} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Star({ metal }: { metal: string }) {
  return <svg viewBox="-12 -12 24 24" className="w-full"><path d="M0-11 2.9-4 10.5-3.4 4.7 1.5 6.5 9 0 5-6.5 9-4.7 1.5-10.5-3.4-2.9-4Z" fill={metal} /></svg>;
}

/** Ramadan and Eid: brass lanterns and stars on cords, and a new moon. */
export function Lanterns() {
  const metal = "#D9A44E";
  const cord = "#D9A44E99";
  return (
    <>
      <svg viewBox="0 0 100 100" className="absolute left-[56%] top-3 w-14 -rotate-12 sm:w-20 lg:left-[45%] lg:top-10 lg:w-24">
        <path d="M66 8a44 44 0 1 0 26 66A38 38 0 1 1 66 8Z" fill="#F4DDAE" />
      </svg>
      <Hanging at="3%" cord="0.75rem" size="clamp(2rem,3.2vw,3.2rem)" colour={cord}><Lantern metal={metal} /></Hanging>
      <Hanging at="14%" cord="1.5rem" size="1rem" delay={2} colour={cord} className="lg:hidden"><Star metal={metal} /></Hanging>
      <Hanging at="11%" cord="2.5rem" size="1.25rem" delay={2} colour={cord} className="max-lg:hidden"><Star metal={metal} /></Hanging>
      <Hanging at="17%" cord="0.5rem" size="1.7rem" delay={3.3} colour={cord} className="max-lg:hidden"><Lantern metal={metal} /></Hanging>
      <Hanging at="37%" cord="2.2rem" size="1rem" delay={1} colour={cord} className="max-sm:hidden"><Star metal={metal} /></Hanging>
      <Hanging at="78%" cord="0.75rem" size="clamp(1.8rem,3.6vw,3.6rem)" delay={4} colour={cord} className="lg:hidden"><Lantern metal={metal} /></Hanging>
      <Hanging at="91%" cord="1.75rem" size="1rem" delay={1.5} colour={cord}><Star metal={metal} /></Hanging>
    </>
  );
}
