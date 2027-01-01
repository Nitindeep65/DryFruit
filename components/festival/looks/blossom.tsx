import { Falling, spread } from "./parts";

/** Navreh: petals of the almond blossom in the wind. */
export function Blossom() {
  return (
    <Falling count={24} slow={1.5}>
      {(index) => <svg viewBox="0 0 12 16" width={8 + spread(index, 3, 7)}><path d="M6 16C0 12-1 4 3 .5 4.5-.5 5.5 1 6 2 6.5 1 7.5-.5 9 .5 13 4 12 12 6 16Z" fill={index % 3 ? "#FBE3E6" : "#EFB7C3"} /></svg>}
    </Falling>
  );
}
