import { Garland } from "./parts";

const orange = ["#E8780F", "#F6A81C", "#D85D0B"];
const yellow = ["#F0B31A", "#FFD751", "#DB9510"];

function Marigold({ x, y, r, tone }: { x: number; y: number; r: number; tone: string[] }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[[r, 12, 2], [r * 0.72, 10, 0], [r * 0.44, 7, 1]].map(([radius, count, shade], ring) => (
        <g key={ring}>
          {Array.from({ length: count }, (_, i) => {
            const a = (i / count) * 6.283 + ring * 0.3;
            return <circle key={i} cx={(Math.cos(a) * radius * 0.66).toFixed(1)} cy={(Math.sin(a) * radius * 0.66).toFixed(1)} r={(radius * 0.42).toFixed(1)} fill={tone[shade]} />;
          })}
        </g>
      ))}
      <circle r={r * 0.2} fill={tone[2]} />
    </g>
  );
}

const Leaf = ({ x, y, turn }: { x: number; y: number; turn: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}><path d="M0 0c9 8 10 26 0 42C-10 26-9 8 0 0Z" fill="#3E6B36" /><path d="M0 3v34" stroke="#86A860" strokeWidth="1.2" /></g>
);

/** Ganesh Chaturthi, Navratri, Onam and Baisakhi: a door garland of marigolds and mango leaves. */
export function Marigolds() {
  return (
    <Garland width={240}>
      {() => (
        <svg viewBox="0 0 240 118" className="w-full overflow-visible">
          {[36, 66, 96, 126, 156, 186, 216].map((x) => <Leaf key={x} x={x - 6} y={13 + 23 * (1 - ((x - 126) / 126) ** 2)} turn={(x - 126) * -0.09} />)}
          {Array.from({ length: 12 }, (_, i) => {
            const x = 10 + i * 20;
            return <Marigold key={i} x={x} y={8 + 24 * (1 - ((x - 120) / 120) ** 2)} r={11} tone={i % 2 ? yellow : orange} />;
          })}
          <path d="M0 8v84" stroke="#3E6B36" strokeWidth="1.5" />
          {[22, 40, 58, 76].map((y, i) => <g key={y}><Marigold x={0} y={y} r={9.5} tone={i % 2 ? yellow : orange} /><Marigold x={240} y={y} r={9.5} tone={i % 2 ? yellow : orange} /></g>)}
          <Leaf x={0} y={84} turn={0} /><Leaf x={240} y={84} turn={0} />
        </svg>
      )}
    </Garland>
  );
}
