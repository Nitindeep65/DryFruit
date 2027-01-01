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

/** New Year's table: the same one every year, with the year in balloons behind it. */
const newYear: Spot[] = [
  { slug: dates, wide: [67.6, 56.2], phone: [47.8, 57.9] },
  { slug: almonds, wide: [96, 49.1], phone: [81, 53.2] },
  { slug: walnuts, wide: [48.2, 46.4], phone: [24.8, 51.5] },
  { slug: cashews, wide: [88.2, 81], phone: [72.1, 73.3] },
  { slug: cherries, wide: [50.4, 80], phone: [27.9, 72.8] },
];

type Scene = { files: string; spots: Spot[] };

export const SCENES: Record<string, Scene> = {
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
  newyear: { files: "/festivals/newyear", spots: newYear },
  "newyear-2027": { files: "/festivals/newyear-2027", spots: newYear },
  "newyear-2028": { files: "/festivals/newyear-2028", spots: newYear },
  christmas: { files: "/festivals/christmas", spots: [
    { slug: cherries, wide: [43.3, 62.9], phone: [19.3, 62] },
    { slug: almonds, wide: [96.5, 61.1], phone: [83.6, 60.8] },
    { slug: walnuts, wide: [58.4, 83.6], phone: [37.2, 75] },
    { slug: apricots, wide: [85.2, 85.9], phone: [68.7, 76.4] },
  ] },
  lohri: { files: "/festivals/lohri", spots: [
    { slug: almonds, wide: [96.3, 51.2], phone: [81.4, 54.5] },
    { slug: cashews, wide: [88.8, 82.2], phone: [72.9, 74.1] },
  ] },
  kites: { files: "/festivals/kites", spots: [
    { slug: almonds, wide: [96.5, 53.6], phone: [81.8, 56] },
    { slug: cashews, wide: [89.5, 83.1], phone: [73.6, 74.6] },
  ] },
  republic: { files: "/festivals/republic", spots: [
    { slug: cashews, wide: [67.6, 57.1], phone: [47.8, 58.5] },
    { slug: apricots, wide: [96.1, 49.8], phone: [81.1, 53.6] },
    { slug: walnuts, wide: [43, 68.4], phone: [19, 65.5] },
    { slug: almonds, wide: [85.7, 84.4], phone: [69.2, 75.4] },
    { slug: dates, wide: [75.3, 34.5], phone: [56.5, 43.9] },
  ] },
  independence: { files: "/festivals/independence", spots: [
    { slug: apricots, wide: [67.6, 57.1], phone: [47.8, 58.5] },
    { slug: cashews, wide: [96.5, 52.9], phone: [81.7, 55.6] },
    { slug: walnuts, wide: [43.8, 52.2], phone: [19.6, 55.2] },
    { slug: almonds, wide: [88.9, 83.1], phone: [73, 74.6] },
  ] },
  eid: { files: "/festivals/eid", spots: [
    { slug: dates, wide: [46.5, 49.3], phone: [22.9, 53.4] },
    { slug: almonds, wide: [96.2, 50.8], phone: [81.3, 54.2] },
    { slug: cashews, wide: [88.3, 82.5], phone: [72.2, 74.2] },
    { slug: apricots, wide: [50.1, 83.3], phone: [27.5, 74.8] },
  ] },
  // The walnuts of the large bowl are still in the shell. Ours come shelled, so their dot is on the bowl beside it.
  herath: { files: "/festivals/herath", spots: [
    { slug: walnuts, wide: [96.2, 50.8], phone: [81.3, 54.2] },
    { slug: almonds, wide: [43.2, 50.8], phone: [18.9, 54.3] },
    { slug: cashews, wide: [88.9, 83.3], phone: [73, 74.7] },
  ] },
  baisakhi: { files: "/festivals/baisakhi", spots: [
    { slug: almonds, wide: [96.5, 53.6], phone: [81.8, 56] },
    { slug: walnuts, wide: [43.8, 54.4], phone: [19.8, 56.6] },
    { slug: cashews, wide: [90, 83.1], phone: [74.3, 74.6] },
  ] },
  rakhi: { files: "/festivals/rakhi", spots: [
    { slug: cashews, wide: [96.5, 48.7], phone: [81.9, 52.9] },
    { slug: almonds, wide: [39.4, 61], phone: [14.7, 60.8] },
    { slug: walnuts, wide: [93.4, 83.9], phone: [78.2, 75.1] },
  ] },
  janmashtami: { files: "/festivals/janmashtami", spots: [
    { slug: almonds, wide: [67.6, 55.7], phone: [47.8, 57.5] },
    { slug: cashews, wide: [96.5, 50.8], phone: [81.8, 54.2] },
    { slug: dates, wide: [90.6, 83.1], phone: [74.9, 74.6] },
  ] },
  ganesh: { files: "/festivals/ganesh", spots: [
    { slug: cashews, wide: [96.5, 49.6], phone: [82.1, 53.4] },
    { slug: almonds, wide: [41, 49.8], phone: [16.4, 53.7] },
  ] },
  onam: { files: "/festivals/onam", spots: [{ slug: cashews, wide: [45.3, 69.5], phone: [21.7, 66.2] }] },
  navratri: { files: "/festivals/navratri", spots: [
    { slug: almonds, wide: [67.6, 57.1], phone: [47.8, 58.5] },
    { slug: cashews, wide: [96.5, 50], phone: [81.6, 53.7] },
    { slug: walnuts, wide: [42.7, 50.6], phone: [18.4, 54.2] },
    { slug: cherries, wide: [90, 83.3], phone: [74.2, 74.7] },
  ] },
  karwa: { files: "/festivals/karwa", spots: [
    { slug: almonds, wide: [67.6, 57.1], phone: [47.8, 58.5] },
    { slug: cashews, wide: [96.5, 50.6], phone: [81.7, 54.1] },
    { slug: walnuts, wide: [44.7, 67.6], phone: [21, 64.9] },
    { slug: dates, wide: [88.9, 83.1], phone: [73, 74.6] },
  ] },
};

/** The picture of a year that nobody has drawn yet is the one without a year. */
export const sceneOf = (name: string): Scene | undefined => SCENES[name] ?? SCENES[name.replace(/-\d{4}$/, "")];
