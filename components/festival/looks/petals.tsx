import { Marigolds } from "./marigolds";
import { Falling, spread } from "./parts";

const colours = ["#F6A81C", "#E8780F", "#FFD751"];

/** Diwali: a door garland, and marigold petals that come down from it. The lamps are in the picture. */
export function Petals() {
  return (
    <>
      <Falling count={16} slow={1.4}>
        {(index) => (
          <svg viewBox="0 0 12 18" width={8 + spread(index, 3, 6)}>
            <path d="M6 18C1 14-1 6 2 1.5c1-1.5 2.5-.5 4 .5 1.5-1 3-2 4-.5C13 6 11 14 6 18Z" fill={colours[index % 3]} />
            <path d="M6 16V5" stroke="#B4500F" strokeWidth=".8" opacity=".5" />
          </svg>
        )}
      </Falling>
      <Marigolds />
    </>
  );
}
