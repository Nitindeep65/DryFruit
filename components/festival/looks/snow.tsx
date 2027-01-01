import { Falling, spread } from "./parts";

const arms = [0, 60, 120, 180, 240, 300];

function Crystal({ size }: { size: number }) {
  return (
    <svg viewBox="-12 -12 24 24" width={size} height={size} fill="none" stroke="#fff" strokeWidth="1.1" strokeLinecap="round">
      {arms.map((turn) => <path key={turn} transform={`rotate(${turn})`} d="M0 0V-10.5M0-7 2.6-9.4M0-7-2.6-9.4M0-4 2-5.8M0-4-2-5.8" />)}
    </svg>
  );
}

/** Winter and Christmas: falling snow, and a drift along the foot of the banner. */
export function Snow() {
  return (
    <>
      <Falling count={34}>
        {(index) => index % 5 === 0
          ? <Crystal size={14 + spread(index, 3, 10)} />
          : <span className="block rounded-full bg-white" style={{ width: 3 + spread(index, 2.3, 5), height: 3 + spread(index, 2.3, 5), opacity: 0.6 + spread(index, 0.13, 0.4) }} />}
      </Falling>
      <SnowDrift />
    </>
  );
}

/** The white edge that carries the banner over into the page. */
export function SnowDrift() {
  return (
    <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-8 w-full sm:h-14 lg:h-20">
      <path d="M0 58C120 24 236 20 372 44s214 34 338 12 226-46 360-28 240 44 370 6V90H0Z" fill="#fff" opacity=".55" />
      <path d="M0 74C150 40 270 52 402 62s232 6 356-10 222-26 348-6 226 30 334 8V90H0Z" fill="var(--background)" />
    </svg>
  );
}
