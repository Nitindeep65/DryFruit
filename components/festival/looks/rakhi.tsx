const petals = Array.from({ length: 12 }, (_, i) => i * 30);

/** Raksha Bandhan: a thread across the banner with a rakhi on it. */
export function Rakhi() {
  return (
    <svg viewBox="0 0 1600 120" className="absolute -top-3 left-1/2 h-20 w-[66rem] max-w-none -translate-x-1/2 lg:h-28 lg:w-[96rem] 2xl:h-36 2xl:w-[120rem] sm:top-0" fill="none">
      <path d="M0 40c220 44 420-12 640 18s300 24 420 0 340-44 540-4" stroke="#D9362B" strokeWidth="5" />
      <path d="M0 48c220 32 420 6 640 14s300 10 420 0 340-28 540-8" stroke="#EFBF5F" strokeWidth="3" />
      {[180, 420, 640, 960, 1180, 1420].map((x, i) => <g key={x} transform={`translate(${x} ${[58, 50, 60, 60, 46, 40][i]})`}><circle r="9" fill="#EFBF5F" /><circle r="5" fill="#A0322A" /></g>)}
      <g transform="translate(800 62)">
        {petals.map((a) => <path key={a} transform={`rotate(${a})`} d="M0-22c9-10 9-22 0-30-9 8-9 20 0 30Z" fill={a % 60 ? "#D9362B" : "#EFBF5F"} />)}
        <circle r="25" fill="#EFBF5F" /><circle r="20" fill="#8E1F2B" />
        {petals.map((a) => <circle key={a} transform={`rotate(${a})`} cy="-15" r="2.2" fill="#FCE9B8" />)}
        <circle r="8" fill="#2F6B52" /><circle r="8" stroke="#FCE9B8" strokeWidth="2" />
      </g>
    </svg>
  );
}
