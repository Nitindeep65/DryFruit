import { Garland } from "./parts";

// Paper pennants in three colours. Not the national flag, which must not be used to advertise.
const colours = ["#E07B1F", "#FFFDF8", "#3F7A4A"];

/** Republic Day and Independence Day: strings of paper pennants. */
export function Pennants() {
  return (
    <>
      <Garland width={270}>
        {() => (
          <svg viewBox="0 0 270 74" className="w-full">
            {Array.from({ length: 9 }, (_, i) => {
              const x = 3 + i * 30, sag = (at: number) => 24 - ((at - 135) / 135) ** 2 * 22;
              const y = sag(x), y2 = sag(x + 26);
              return <path key={i} d={`M${x} ${y}L${x + 26} ${y2} ${x + 13 + (y2 - y) * -0.8} ${(y + y2) / 2 + 38}Z`} fill={colours[i % 3]} stroke="#3D2914" strokeOpacity=".12" />;
            })}
            <path d="M0 2c44 16 90 22 135 22S226 18 270 2" fill="none" stroke="#6B5B45" strokeWidth="1.5" />
          </svg>
        )}
      </Garland>
      <svg viewBox="0 0 600 600" className="absolute -bottom-72 -right-24 w-[34rem] opacity-60 lg:-right-10 lg:w-[46rem]" fill="none" strokeWidth="16">
        <path d="M20 580C20 270 270 20 580 20" stroke="#E07B1F" opacity=".45" /><path d="M60 580C60 292 292 60 580 60" stroke="#fff" /><path d="M100 580c0-266 214-480 480-480" stroke="#3F7A4A" opacity=".45" />
      </svg>
    </>
  );
}
