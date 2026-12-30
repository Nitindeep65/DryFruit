const sky = [[8, 14], [19, 32], [31, 9], [43, 24], [52, 12], [64, 30], [90, 18], [97, 40], [4, 46], [38, 44]];

function Stars() {
  return sky.map(([x, y], i) => (
    <span key={x} className="absolute rounded-full bg-[#F6EBD2]" style={{ left: `${x}%`, top: `${y}%`, width: 2 + (i % 3), height: 2 + (i % 3), opacity: 0.5 + (i % 4) * 0.12 }} />
  ));
}

/** Karwa Chauth: the moon behind the net of the sieve. */
export function Moon() {
  return (
    <>
      <Stars />
      <svg viewBox="0 0 400 400" className="absolute -right-8 -top-18 w-40 lg:-top-36 lg:right-[20%] lg:w-[27rem]">
        <defs>
          <pattern id="sieve" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H13M0 0V13" stroke="#8A5A24" strokeWidth="1.6" /></pattern>
        </defs>
        <circle cx="200" cy="200" r="196" fill="#F3D9A4" opacity=".12" />
        <circle cx="200" cy="200" r="164" fill="#F6E6C2" opacity=".92" />
        <g fill="#E3CB99" opacity=".7"><circle cx="150" cy="150" r="26" /><circle cx="246" cy="126" r="15" /><circle cx="262" cy="232" r="32" /><circle cx="158" cy="262" r="18" /></g>
        <circle cx="200" cy="200" r="164" fill="url(#sieve)" opacity=".4" />
        <circle cx="200" cy="200" r="172" fill="none" stroke="#D49A3E" strokeWidth="14" />
        <circle cx="200" cy="200" r="172" fill="none" stroke="#7A3A12" strokeWidth="2" strokeDasharray="3 12" />
      </svg>
    </>
  );
}

/** Herath: the last thin moon before the dark, over the ripples of the water pot. */
export function Crescent() {
  return (
    <>
      <Stars />
      <svg viewBox="0 0 100 100" className="absolute right-5 top-4 w-16 sm:w-24 lg:right-auto lg:left-[46%] lg:top-10 lg:w-28"><path d="M70 7a45 45 0 1 0 23 63A42 42 0 1 1 70 7Z" fill="#EDEFE6" /></svg>
      <svg viewBox="0 0 800 300" className="absolute -bottom-10 right-0 w-[40rem] max-w-none lg:w-[62rem]" fill="none" stroke="#DCE4E6" strokeWidth="1.5">
        {[60, 130, 205, 285, 370].map((r, i) => <ellipse key={r} cx="520" cy="210" rx={r} ry={r * 0.3} opacity={0.42 - i * 0.07} />)}
      </svg>
    </>
  );
}
