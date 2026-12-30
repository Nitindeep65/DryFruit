import { cn } from "@/lib/utils";
import { spread } from "./parts";

const clouds = [
  { at: "-right-20 -top-28 w-52 lg:right-auto lg:left-[44%] lg:-top-36 lg:w-80", colour: "#D81B60", turn: 20 },
  { at: "-left-24 -bottom-24 w-56 lg:-left-40 lg:-bottom-56 lg:w-96", colour: "#F2A900", turn: 130 },
  { at: "-left-24 -top-32 w-52 lg:-left-32 lg:-top-48 lg:w-80", colour: "#1E8E5A", turn: 250 },
  { at: "left-[34%] -bottom-48 w-80 max-lg:hidden", colour: "#7A2E9E", turn: 70 },
];

/** A handful of dry colour in the air: dense in the middle, with grains flying off. */
function Handful({ colour, turn }: { colour: string; turn: number }) {
  return (
    <svg viewBox="-100 -100 200 200" className="w-full overflow-visible" style={{ transform: `rotate(${turn}deg)` }} fill={colour}>
      {/* Noise tears the edges, as dry powder does in the air. */}
      <filter id={`powder${turn}`} x="-40%" y="-40%" width="180%" height="180%">
        <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="4" seed={turn} />
        <feDisplacementMap in="SourceGraphic" scale="46" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <g filter={`url(#powder${turn})`}>
        <circle r="70" opacity=".22" /><circle r="56" opacity=".45" cx="4" cy="-3" /><circle r="40" opacity=".75" cx="-4" cy="3" />
      </g>
      {Array.from({ length: 70 }, (_, i) => {
        const angle = i * 2.4, far = 52 + spread(i, 17.3, 46);
        return <circle key={i} cx={(Math.cos(angle) * far).toFixed(1)} cy={(Math.sin(angle) * far).toFixed(1)} r={0.6 + spread(i, 1.3, 2.4)} opacity={(1.25 - far / 110).toFixed(2)} />;
      })}
    </svg>
  );
}

/** Holi: clouds of colour from the edges. */
export function Colours() {
  return clouds.map(({ at, ...cloud }) => <div key={cloud.colour} className={cn("absolute", at)}><Handful {...cloud} /></div>);
}
