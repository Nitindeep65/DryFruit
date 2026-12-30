import css from "../festival.module.css";
import { Falling, Garland } from "./parts";
import { SnowDrift } from "./snow";

const colours = ["#C2452D", "#F0B64A", "#4F7A52", "#FFF3D6"];
/** Where the bulbs hang on one bow of the wire: x, y and how far it leans. */
const bulbs = [[24, 19, 16], [72, 35, 9], [120, 43, 3], [168, 43, -3], [216, 35, -9], [264, 19, -16]];

/** Christmas: a wire of coloured bulbs with fir, over quiet snow. */
export function StringLights() {
  return (
    <>
      <Falling count={18} slow={1.3}>{(index) => <span className="block size-1.5 rounded-full bg-white" style={{ opacity: 0.55 + (index % 4) * 0.12 }} />}</Falling>
      <Garland width={288}>
        {(bow) => (
          <svg viewBox="0 0 288 84" className="w-full" fill="none">
            <path d="M0 0c40 34 96 46 144 46S248 34 288 0" stroke="#2F4A34" strokeWidth="3" />
            {Array.from({ length: 23 }, (_, i) => {
              const x = 8 + i * 12, y = 46 - ((x - 144) / 144) ** 2 * 44;
              return <path key={i} d={`M${x} ${y}l-7-8m7 8 8-7m-8 7-5 9m5-9 7 8`} stroke={i % 3 ? "#3F6B47" : "#2F5237"} strokeWidth="2" strokeLinecap="round" />;
            })}
            {bulbs.map(([x, y, lean], i) => {
              const colour = colours[(i + bow) % colours.length];
              return (
                <g key={x} transform={`translate(${x} ${y + 3}) rotate(${lean})`}>
                  <circle cy="15" r="15" fill={colour} opacity=".22" />
                  <rect x="-3.5" width="7" height="6" rx="1.5" fill="#4A3A26" />
                  <path className={css.twinkle} style={{ animationDelay: `${-(i * 0.9 + bow)}s` }} d="M0 5c5.5 0 7.5 5 7 9.5C6.5 20 3 26 0 27c-3-1-6.5-7-7-12.5C-7.5 10-5.5 5 0 5Z" fill={colour} />
                  <path d="M-3 11c-.8 2.4-.6 5 .3 7" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".7" />
                </g>
              );
            })}
          </svg>
        )}
      </Garland>
      <SnowDrift />
    </>
  );
}
