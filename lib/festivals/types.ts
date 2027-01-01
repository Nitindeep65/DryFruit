/** What moves in the banner. Each is a component in components/festival/looks. */
export type FestivalLook = "snow" | "fireworks" | "sparks" | "kites" | "petals" | "stars" | "powder" | "blossom";

/** What stands over the hills at the foot of every page. Drawn in components/festival/horizon.tsx. */
export type FestivalSky = "snow" | "fireworks" | "fire" | "kites" | "sun" | "crescent" | "full-moon" | "lamps" | "powder" | "blossom";

export interface FestivalDates {
  /** First and last day it shows, in India, both included: "2027-01-12". */
  from: string;
  until: string;
  /** The festival itself, when it is one day. */
  day?: string;
}

export interface FestivalLink {
  label: string;
  href: string;
}

export interface Festival {
  /** Never changes, because the on/off switch in the admin area is saved under it. */
  id: string;
  /** For the admin area. */
  name: string;
  look: FestivalLook;
  /** The garland under the header and the small sign: public/festivals/ornaments/<name>-trim.webp and -mark.webp. */
  ornaments: string;
  sky: FestivalSky[];
  /** What to call the day in a sentence, when `name` lists more than one festival. */
  dayName?: string;
  /** One entry a year. The moon decides many dates, so nobody can work them out ahead. */
  dates: FestivalDates[];
  /** The day follows the moon and can move by one. */
  moon?: true;
  /**
   * The line at the very top of every page. Keep it under 60 letters. `{year}` in the words and in the name
   * of the scene becomes the year of the festival.
   */
  strip: string;
  /** Under 40 letters, or it fills a phone. */
  title: string;
  text: string;
  button: FestivalLink;
  second?: FestivalLink;
  /** A wide scene of lib/scenes.ts. Without one the first three products of the shelf stand in arches. */
  scene?: { name: string; alt: string };
  colours: {
    /** Background of the banner. With a scene: the colour of its left edge. */
    ground: string;
    /** "light" words on a dark ground, or "dark" words on a light one. */
    words: "light" | "dark";
    /** Lines and small ornaments. */
    accent: string;
    /** For the line at the top, which has cream words. Needed when `ground` is light. */
    strip?: string;
  };
  /** These products come first in the list under the banner. The first two wear the badge everywhere: up to 18 letters. */
  shelf: { title: string; slugs: string[]; badge: string };
  /** Comes first in the list of the gift form. */
  occasion?: string;
}

/** What the owner has changed about one festival. The rest stays as it is in the calendar. */
export interface FestivalChange {
  /** Takes the place of the calendar's dates of the same season. */
  dates?: FestivalDates;
  strip?: string;
  title?: string;
  text?: string;
}

/** What the owner chose in the admin area. */
export interface FestivalSwitches {
  /** Hides every festival at once. */
  allOff: boolean;
  /** "on" shows it now, whatever the date. "off" hides it. Not listed means by date. */
  choices: Record<string, "on" | "off">;
  /** By festival id. */
  changes: Record<string, FestivalChange>;
}

export const NO_SWITCHES: FestivalSwitches = { allOff: false, choices: {}, changes: {} };
