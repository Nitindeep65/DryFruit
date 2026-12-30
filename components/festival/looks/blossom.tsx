import { Falling, spread } from "./parts";

function Flower({ x, y, r, turn }: { x: number; y: number; r: number; turn: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${r / 20})`}>
      {[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d="M0-2C-9-6-11-17-4-20-2-21-1-19 0-18c1-1 2-3 4-2 7 3 5 14-4 18Z" fill="#FFF7F5" stroke="#E9A9B8" strokeWidth=".8" />)}
      <circle r="4.5" fill="#D96C88" opacity=".75" />
      {[0, 60, 120, 180, 240, 300].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0-3v-5" stroke="#C7768A" strokeWidth=".7" /><circle cy="-8.5" r="1.1" fill="#E3B23C" /></g>)}
    </g>
  );
}

/** Navreh: a branch of almond blossom, and petals in the wind. */
export function Blossom() {
  return (
    <>
      <Falling count={18} slow={1.5}>
        {(index) => <svg viewBox="0 0 12 16" width={8 + spread(index, 3, 7)}><path d="M6 16C0 12-1 4 3 .5 4.5-.5 5.5 1 6 2 6.5 1 7.5-.5 9 .5 13 4 12 12 6 16Z" fill={index % 3 ? "#FBE3E6" : "#EFB7C3"} /></svg>}
      </Falling>
      <svg viewBox="0 0 420 130" className="absolute -left-6 top-0 w-72 sm:w-96 lg:w-[27rem]" fill="none">
        <path d="M-6 6c70 4 128 24 186 36s118 8 196 42M110 24c26-2 48-14 66-22M214 46c22 14 34 30 60 40" stroke="#6E4A36" strokeWidth="5" strokeLinecap="round" />
        <path d="M300 60c20-4 34-14 50-26" stroke="#6E4A36" strokeWidth="3" strokeLinecap="round" />
        {[[40, 12, 17, 0], [92, 30, 20, 30], [150, 10, 16, 50], [178, 44, 21, 10], [232, 44, 17, 70], [272, 86, 18, 20], [312, 62, 20, 40], [350, 34, 14, 5], [374, 86, 17, 60]].map(([x, y, r, turn]) => <Flower key={x} x={x} y={y} r={r} turn={turn} />)}
        {[[64, 26], [126, 34], [206, 58], [252, 66], [334, 80], [398, 92]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.5" fill="#E9A9B8" />)}
      </svg>
    </>
  );
}
