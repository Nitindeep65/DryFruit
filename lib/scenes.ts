/**
 * The wide pictures at the top of the home page, and where each product stands in
 * them: percent from the left and from the top, in the wide picture and in the
 * square one for phones. Written by the program that draws the pictures.
 */
export type Spot = { slug: string; wide: [x: number, y: number]; phone: [x: number, y: number] };

const [walnuts, almonds, cherries, cashews, dates, apricots] = [
  "kashmiri-walnuts", "kashmiri-mamra-almonds", "kashmiri-dried-shahi-cherries", "premium-cashew-nuts", "kashmiri-mazafati-dates", "kashmiri-dried-apricots",
];

/** The usual table: six bowls. The winter scene has them in the same places. */
const six: Spot[] = [
  { slug: walnuts, wide: [67.7, 47.2], phone: [48.2, 48.1] },
  { slug: almonds, wide: [94, 38.2], phone: [85.5, 40.5] },
  { slug: cherries, wide: [42.5, 35.3], phone: [14.2, 38.6] },
  { slug: cashews, wide: [86.1, 77.2], phone: [72.6, 69.9] },
  { slug: dates, wide: [48.5, 74.8], phone: [23.6, 68.6] },
  { slug: apricots, wide: [72.4, 17.9], phone: [53.9, 24.6] },
];

/** The heaps of about 30 g on the wooden table (`components/home/handful.tsx`). The place is that of the label under each heap. */
export const HEAPS: Spot[] = [
  { slug: almonds, wide: [14.7, 38], phone: [25.5, 29] },
  { slug: walnuts, wide: [50, 38], phone: [74.5, 29] },
  { slug: cashews, wide: [85.3, 38], phone: [25.5, 62] },
  { slug: apricots, wide: [13.6, 94], phone: [74.5, 62] },
  { slug: dates, wide: [50, 94], phone: [25.5, 97] },
  { slug: cherries, wide: [86.4, 94], phone: [74.5, 97] },
];

export const SCENES: Record<string, { files: string; spots: Spot[] }> = {
  table: { files: "/hero/table", spots: six },
  winter: { files: "/festivals/winter", spots: six },
  evening: { files: "/festivals/evening", spots: [
    { slug: dates, wide: [67.7, 47.2], phone: [48.2, 48.1] },
    { slug: almonds, wide: [94, 36.6], phone: [84.1, 39.2] },
    { slug: apricots, wide: [45, 33.1], phone: [17, 37] },
    { slug: cashews, wide: [88.2, 77.2], phone: [75, 69.9] },
    { slug: cherries, wide: [50.5, 76.8], phone: [26, 69.4] },
  ] },
  holi: { files: "/festivals/holi", spots: [{ slug: cashews, wide: [67.7, 47.2], phone: [48.2, 48.1] }] },
  blossom: { files: "/festivals/blossom", spots: [
    { slug: walnuts, wide: [67.7, 47.2], phone: [48.2, 48.1] },
    { slug: almonds, wide: [94, 37.1], phone: [84.7, 39.7] },
    { slug: apricots, wide: [43, 35.2], phone: [14.8, 38.5] },
    { slug: cashews, wide: [86.6, 77.2], phone: [73.3, 69.9] },
    { slug: cherries, wide: [49, 75.9], phone: [24.2, 69.4] },
  ] },
  lamps: { files: "/festivals/lamps", spots: [
    { slug: almonds, wide: [67.7, 47.2], phone: [48.2, 48.1] },
    { slug: cashews, wide: [94, 38.2], phone: [84.1, 40.5] },
    { slug: walnuts, wide: [43, 35.2], phone: [14.8, 38.5] },
    { slug: cherries, wide: [72, 18.1], phone: [53.3, 24.7] },
  ] },
};
