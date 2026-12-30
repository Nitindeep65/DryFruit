/**
 * The paper landscape of the journey: Kashmir, Ladakh, the desert, the coast. It is a stage, not
 * a map. Three sheets lie behind each other and move at different speeds (see journey.module.css).
 * Everything is drawn once on the server, so no browser has to work it out.
 */

/** One world is this wide and high. `EDGE` is what each sheet shows beyond both ends on wide screens. */
export const WORLD = { width: 4800, height: 600, edge: 1300 };

type Point = [x: number, y: number];

/** Always the same "random" numbers for the same start, so server and browser agree. */
function chance(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
const round = (n: number) => Math.round(n * 10) / 10;

/** A ridge from x to x, rising to its full height in the middle and falling away at both ends. */
function ridge({ from, to, base, height, step, seed, flat = 0.25 }: { from: number; to: number; base: number; height: number; step: number; seed: number; flat?: number }) {
  const next = chance(seed);
  const points: Point[] = [[from, base]];
  for (let x = from + step / 2, up = true; x < to - step / 3; x += step * (0.75 + next() * 0.5), up = !up) {
    const part = (x - from) / (to - from);
    const rise = Math.min(1, Math.min(part, 1 - part) / flat);
    points.push([round(x), round(base - height * rise * (up ? 0.72 + next() * 0.28 : 0.38 + next() * 0.2))]);
  }
  points.push([to, base]);
  return points;
}

/** `soft` for hills and dunes, without it for rock. */
function shape(points: Point[], soft?: boolean) {
  const bottom = WORLD.height;
  const [first] = points;
  let line = `M${first[0]} ${bottom}V${first[1]}`;
  if (soft) {
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1], [x1, y1] = points[i], half = round((x0 + x1) / 2);
      line += `C${half} ${y0} ${half} ${y1} ${x1} ${y1}`;
    }
  } else for (const [x, y] of points.slice(1)) line += `L${x} ${y}`;
  return `${line}V${bottom}Z`;
}

/** Snow on every peak that is higher than its neighbours: down both slopes, with a torn lower edge. */
function snow(points: Point[], depth: number, seed: number) {
  const next = chance(seed);
  const along = ([x0, y0]: Point, [x1, y1]: Point, y: number): Point => [round(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)), round(y)];
  return points.flatMap((peak, i) => {
    const left = points[i - 1], right = points[i + 1];
    if (!left || !right || left[1] <= peak[1] || right[1] <= peak[1]) return [];
    const deep = Math.min(depth * (0.7 + next() * 0.5), (Math.min(left[1], right[1]) - peak[1]) * 0.8);
    if (deep < 12) return [];
    const [a, b] = [along(peak, left, peak[1] + deep), along(peak, right, peak[1] + deep * 0.9)];
    const width = b[0] - a[0];
    const teeth = [0.8, 0.62, 0.45, 0.27].map((part, k) => `L${round(a[0] + width * part)} ${round(peak[1] + deep * (k % 2 ? 1.02 : 0.62))}`).join("");
    return [`M${peak[0]} ${peak[1]}L${b[0]} ${b[1]}${teeth}L${a[0]} ${a[1]}Z`];
  }).join("");
}

/** Where the ground is at a place of the world. The trees, the houses and the signs stand on it. */
export const groundAt = (x: number) => 482 + 12 * Math.sin(x / 210) + 7 * Math.sin(x / 93 + 1);
function ground(from: number, to: number, lift = 0) {
  const points: Point[] = [];
  for (let x = from; x <= to; x += 60) {
    // Both ends run out under the next ground.
    const end = Math.min(1, (x - from) / 240, (to - x) / 240);
    points.push([x, round(groundAt(x) - lift + (1 - end) * (1 - end) * 70)]);
  }
  return shape(points, true);
}

/** One sheet of paper. `depth` 1 is the ground people stand on; less is farther away and slower. */
function Sheet({ depth, className, children }: { depth: number; className: string; children: React.ReactNode }) {
  const wide = WORLD.width * depth + 2 * WORLD.edge;
  return (
    <svg viewBox={`${-WORLD.edge} 0 ${wide} ${WORLD.height}`} className={className} style={{ "--depth": depth, "--wide": wide } as React.CSSProperties} aria-hidden="true">
      {children}
    </svg>
  );
}

/** Paper has an edge that catches the light. */
const edge = (colour: string) => ({ stroke: colour, strokeWidth: 2, strokeLinejoin: "round" as const });

/** The snow mountains, seen from everywhere. */
export function FarSheet({ className }: { className: string }) {
  const depth = 0.3, at = (x: number) => x * depth;
  const back = ridge({ from: -1300, to: at(4900), base: 430, height: 330, step: 118, seed: 41, flat: 0.42 });
  const front = ridge({ from: at(-900), to: at(4300), base: 450, height: 270, step: 92, seed: 97, flat: 0.4 });
  return (
    <Sheet depth={depth} className={className}>
      <circle cx={at(4000)} cy="150" r="58" fill="#D4A574" />
      <path d={shape(back)} fill="#3B4A3A" />
      <path d={snow(back, 74, 5)} fill="#B9BDB0" />
      <path d={shape(front)} fill="#56604E" />
      <path d={snow(front, 66, 11)} fill="#EFE9DD" />
      <path d={shape(ridge({ from: at(3300), to: at(4800) + 1300, base: 470, height: 60, step: 240, seed: 12 }), true)} fill="#4A5B43" />
    </Sheet>
  );
}

/** The hills behind each place. */
export function MiddleSheet({ className }: { className: string }) {
  const depth = 0.62, at = (x: number) => Math.round(x * depth);
  const rock = ridge({ from: at(1500), to: at(3350), base: 500, height: 330, step: 104, seed: 23, flat: 0.3 });
  const lowRock = ridge({ from: at(1750), to: at(3150), base: 500, height: 210, step: 84, seed: 71, flat: 0.3 });
  return (
    <Sheet depth={depth} className={className}>
      <path d={shape(rock)} fill="#8A7560" {...edge("#A08B74")} />
      <path d={snow(rock, 58, 3)} fill="#F4EFE5" />
      <path d={shape(ridge({ from: -1300, to: at(2150), base: 500, height: 190, step: 170, seed: 8, flat: 0.22 }), true)} fill="#3F5936" {...edge("#54704A")} />
      <path d={shape(lowRock)} fill="#A88F72" {...edge("#BEA688")} />
      <path d={shape(ridge({ from: -1300, to: at(1950), base: 505, height: 118, step: 130, seed: 31, flat: 0.18 }), true)} fill="#4F6E43" {...edge("#668658")} />
      <path d={shape(ridge({ from: at(2850), to: at(4150), base: 505, height: 150, step: 190, seed: 15, flat: 0.35 }), true)} fill="#B58550" {...edge("#CC9E69")} />
      <path d={shape(ridge({ from: at(3750), to: at(4800) + 1300, base: 510, height: 105, step: 210, seed: 19, flat: 0.16 }), true)} fill="#3E6340" {...edge("#557C55")} />
    </Sheet>
  );
}

/* ── What stands on the ground ── Each is drawn around its foot at 0,0. */

type Thing = { x: number; size?: number; y?: number };
const put = ({ x, size = 1, y }: Thing) => `translate(${x} ${round(y ?? groundAt(x) + 6)}) scale(${size})`;

const Poplar = (at: Thing) => <g transform={put(at)}><path d="M0 0v-24" stroke="#5B3B22" strokeWidth="5" /><path d="M0-128c12 26 15 62 9 104-6 5-12 5-18 0-6-42-3-78 9-104Z" fill="#6B8A4E" {...edge("#83A264")} /></g>;

/** The chinar in October. */
const Chinar = (at: Thing) => (
  <g transform={put(at)}>
    <path d="M0 0v-62M0-34l-22-22M0-40l24-24" stroke="#4A2F1B" strokeWidth="8" strokeLinecap="round" fill="none" />
    <path d="M-62-70c-14-26 4-48 22-50 4-28 34-40 52-22 24-12 50 8 46 32 20 12 14 44-10 46-10 16-34 16-44 4-16 12-52 14-66-10Z" fill="#B4562C" {...edge("#CC7347")} />
    <path d="M-28-84l10 8M6-116l8 10M30-84l10 6M-6-72l8 6M-36-106l6 8" stroke="#D98B55" strokeWidth="4" strokeLinecap="round" />
  </g>
);

const WalnutTree = (at: Thing) => (
  <g transform={put(at)}>
    <path d="M0 0v-54M0-30l-18-18M0-36l18-16" stroke="#5B3B22" strokeWidth="8" strokeLinecap="round" fill="none" />
    <path d="M-54-62c-12-24 6-44 24-44 6-24 40-28 52-8 24-6 42 16 34 36 8 18-10 34-28 30-14 12-32 10-40 2-16 8-36 2-42-16Z" fill="#2F4D2A" {...edge("#4A6B41")} />
    {[[-32, -72], [-12, -92], [12, -68], [30, -86], [2, -108]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#A9BF6E" />)}
  </g>
);

/** Almond trees bloom before they have leaves. */
const AlmondTree = (at: Thing) => (
  <g transform={put(at)}>
    <path d="M0 0c2-22-2-34 0-52M0-32c-10-14-24-18-30-34M0-38c12-10 22-16 28-32M0-50c-2-16-8-20-10-34M0-50c4-14 8-18 12-32" stroke="#5B3B22" strokeWidth="6" strokeLinecap="round" fill="none" />
    {[[-32, -72, 13], [-12, -90, 15], [14, -88, 14], [32, -74, 13], [-22, -54, 9], [2, -70, 12], [22, -54, 9]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#F1E4D8" />)}
    {[[-34, -74], [-10, -92], [16, -86], [30, -72], [2, -70]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.500" fill="#C98F7B" />)}
  </g>
);

const ApricotTree = (at: Thing) => (
  <g transform={put(at)}>
    <path d="M0 0v-44" stroke="#5B3B22" strokeWidth="7" strokeLinecap="round" />
    <circle cy="-62" r="33" fill="#58763E" {...edge("#729155")} />
    {[[-16, -70], [0, -84], [16, -66], [-4, -54], [12, -48], [-20, -52]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.500" fill="#E08A3C" />)}
  </g>
);

const DatePalm = (at: Thing) => (
  <g transform={put(at)} fill="none" strokeLinecap="round">
    <path d="M0 0c6-40 4-74 0-108" stroke="#6E4A2C" strokeWidth="10" />
    <path d="M0-108c-16-26-42-30-64-12M0-108c16-26 42-30 64-12M0-108c-26-12-50-2-58 26M0-108c26-12 50-2 58 26M0-108c-6-24-22-38-40-40M0-108c6-24 22-38 40-40" stroke="#3F6233" strokeWidth="8" />
    <path d="M-8-100c-8 6-10 14-9 24M8-100c8 6 10 14 9 24" stroke="#A65A2A" strokeWidth="8" />
  </g>
);

const CoconutPalm = (at: Thing) => (
  <g transform={put(at)} fill="none" strokeLinecap="round">
    <path d="M0 0c-4-52 10-96 34-138" stroke="#7A5636" strokeWidth="8" />
    <path d="M34-138c-20-20-46-18-62 2M34-138c10-24 36-34 58-20M34-138c-26-4-44 14-46 38M34-138c26-4 46 12 50 36M34-138c-4-20-18-32-36-32" stroke="#4C7C46" strokeWidth="8" />
    <g fill="#8A5A34" stroke="none"><circle cx="28" cy="-130" r="6" /><circle cx="40" cy="-129" r="6" /></g>
  </g>
);

const CashewTree = (at: Thing) => (
  <g transform={put(at)}>
    <path d="M0 0c0-20-4-30-2-44M-2-24l-24-20M-2-28l24-18" stroke="#5B3B22" strokeWidth="8" strokeLinecap="round" fill="none" />
    <path d="M-66-48c-8-22 12-38 30-34 12-20 44-20 56-4 22-8 46 8 42 28 0 18-22 24-36 16-18 12-34 8-42 0-18 10-44 10-50-6Z" fill="#3E6B3A" {...edge("#5B8A53")} />
    {[[-36, -50], [-8, -58], [22, -48], [40, -62]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M0 0c-6 2-8 12 0 16 8-4 6-14 0-16Z" fill="#D9652B" /><path d="M-1 16c-5 1-5 7 0 8 3 0 4-3 3-4" fill="#EADFC8" /></g>)}
  </g>
);

/** A tall Kashmiri house: brick, a steep tin roof, carved windows. */
const House = (at: Thing) => (
  <g transform={put(at)}>
    <path d="M-44 0v-78h88V0Z" fill="#8E4A2E" /><path d="M-44-40h88" stroke="#6B3520" strokeWidth="4" />
    <path d="M-54-76 0-128l54 52Z" fill="#7D8C86" {...edge("#A3B0AA")} /><path d="M-14-94a14 14 0 0 1 28 0v12h-28Z" fill="#3D2914" />
    {[-28, 0, 28].map((x) => <g key={x} fill="#F0D9A8"><path d={`M${x - 7}-48v-14a7 7 0 0 1 14 0v14Z`} />{x !== 0 && <path d={`M${x - 7}-10v-14a7 7 0 0 1 14 0v14Z`} />}</g>)}
    <path d="M-8 0v-26h16V0Z" fill="#3D2914" />
  </g>
);

/** White houses of Ladakh with flat roofs and dark windows. */
const WhiteHouse = (at: Thing) => (
  <g transform={put(at)}>
    <path d="M-60 0l4-52h52l2 52Z" fill="#EFE7D8" /><path d="M-8 0l4-82h56l6 82Z" fill="#F8F3E8" />
    <path d="M-60-58h60v8h-60ZM-8-90h64v9H-8Z" fill="#7B3E26" />
    <path d="M-44-38h12v14h-12ZM-24-38h12v14h-12ZM8-66h12v16H8ZM30-66h12v16H30ZM8-36h12v16H8ZM30-36h12v16H30Z" fill="#3D2914" />
  </g>
);

const Camel = (at: Thing) => (
  <g transform={put(at)}>
    <path d="M-34 0l3-34c-6-8-4-22 8-24 8-2 12-18 22-18s12 14 20 18c8 2 14-4 18-18l4-16c2-8 18-8 20 2l-10 4-6 26c-2 12-8 18-16 22L32 0h-7l-2-28c-12 4-28 4-40 0l-8 28Z" fill="#7A5230" />
    <path d="M-16-60c4-14 10-18 16-18s12 6 15 16l-2 14h-26Z" fill="#A04E2C" />
  </g>
);

/** A shikara on the lake. */
const Shikara = (at: Thing) => (
  <g transform={put(at)}>
    <path d="M-92-14c26 16 138 18 184-6-10 26-32 32-82 32S-80 8-92-14Z" fill="#6B3F22" {...edge("#8C5A36")} />
    <path d="M-38-8v-36M26-8v-36" stroke="#C99A62" strokeWidth="4" /><path d="M-50-42c18-22 68-22 88 0Z" fill="#C4562F" {...edge("#DB7B50")} /><path d="M-50-42h88v7l-11-4-11 5-11-5-11 5-11-5-11 5-11-5-11 4Z" fill="#F0D9A8" />
  </g>
);

const Sailboat = (at: Thing) => (
  <g transform={put(at)}><path d="M-46-6h92c-8 18-20 20-46 20S-38 12-46-6Z" fill="#7B3E26" /><path d="M0-8v-104" stroke="#5B3B22" strokeWidth="4" /><path d="M5-108c28 24 38 58 38 92H5Z" fill="#F4EFE5" /><path d="M-5-92c-20 22-28 46-30 76h30Z" fill="#E3D3B4" /></g>
);

const ripples = (x: number, y: number, count: number) => Array.from({ length: count }, (_, i) => `M${x + i * 74 + (i % 2) * 20} ${y + (i % 3) * 11}q17-8 34 0`).join("");
const flags = ["#A04E2C", "#F4EFE5", "#D4A574", "#4B6B4B", "#5E8A87"];

/** Lakes, trees, houses and people's things. The signs of the places stand on this sheet. */
export function NearSheet({ className }: { className: string }) {
  return (
    <Sheet depth={1} className={className}>
      {/* the desert, the rock and the coast first, so that the green runs out over them */}
      <path d={ground(1750, 3150, 4)} fill="#C6AA85" {...edge("#DCC5A5")} />
      <path d={ground(2950, 4000, 14)} fill="#D6A66B" {...edge("#E8C28F")} />
      <path d={ground(3820, 4800 + WORLD.edge, 2)} fill="#E2C592" {...edge("#F0DCB6")} />
      <path d={ground(-WORLD.edge, 1980)} fill="#5F8050" {...edge("#7A9C69")} />

      <Poplar x={-420} /><Poplar x={-370} size={0.85} /><WalnutTree x={-210} /><House x={-40} size={0.9} /><Chinar x={120} />
      <AlmondTree x={250} size={0.9} /><AlmondTree x={345} size={1.1} /><AlmondTree x={520} /><AlmondTree x={600} size={0.8} />
      <WalnutTree x={735} size={0.95} /><WalnutTree x={960} size={1.15} /><House x={1075} size={1.05} /><Poplar x={1150} size={0.95} /><Poplar x={1186} size={0.8} />
      {/* the lake */}
      <path d="M1215 506c60-22 330-26 430-4 40 8 40 26 0 34-110 22-370 20-440 0-34-10-28-22 10-30Z" fill="#6F9A98" {...edge("#A5C4BF")} />
      <path d={ripples(1250, 512, 5)} stroke="#D5E4DF" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Shikara x={1445} y={516} /><Chinar x={1812} size={1.1} /><Poplar x={1905} size={0.8} />

      <WhiteHouse x={2080} size={0.95} /><ApricotTree x={2180} /><ApricotTree x={2350} size={0.85} />
      <path d="M2430 380q130 60 260 8" stroke="#EFE9DD" strokeWidth="2.500" fill="none" /><path d="M2430 380v106M2690 388v96" stroke="#6E4A2C" strokeWidth="6" strokeLinecap="round" />
      {flags.concat(flags).map((colour, i) => { const t = (i + 0.7) / 10.4; return <path key={i} d={`M${round(2430 + 260 * t)} ${round(380 + 8 * t + 4 * 30 * t * (1 - t))}l2 20 9-7 8 8 1-20Z`} fill={colour} />; })}
      <WhiteHouse x={2800} size={0.8} />

      <DatePalm x={3120} size={0.9} /><DatePalm x={3205} size={1.15} /><Camel x={3480} size={0.95} /><Camel x={3590} size={0.78} /><DatePalm x={3730} size={1.05} /><DatePalm x={3800} size={0.8} />

      <CashewTree x={4060} size={0.95} /><CoconutPalm x={4120} /><CashewTree x={4385} size={1.05} /><CoconutPalm x={4450} size={1.1} />
      <path d={`M4500 520c70-26 220-30 420-26h${WORLD.edge + 100}v106H4560c-60-20-90-60-60-80Z`} fill="#5E8A87" {...edge("#9DBFB9")} />
      <path d={ripples(4590, 522, 14)} stroke="#D5E4DF" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Sailboat x={4740} y={520} />
      {/* The path from place to place. */}
      <path d={shape([[-WORLD.edge, 566], [0, 556], [900, 570], [1900, 554], [2800, 568], [3700, 555], [4800, 572], [4800 + WORLD.edge, 562]], true)} fill="#1B2715" />
    </Sheet>
  );
}
