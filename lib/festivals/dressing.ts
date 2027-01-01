import { sceneOf } from "../scenes";
import type { Festival } from "./types";

/** What a running festival changes outside its banner. Plain values, because most parts that use it run in the browser. */
export interface Dressing {
  /** The line at the very top of every page. */
  greeting: string;
  /** "For New Year", on the pictures of the products with these addresses. */
  badge: string;
  slugs: string[];
  occasion: string | null;
  /** Its colour is dark, so what stands on it is light. */
  dark: boolean;
  /** The beginning of the address of its picture, as in lib/scenes.ts. */
  picture: string | null;
  /** For `style`. What each value is for stands in app/globals.css, under "A running festival". */
  style: Record<`--festival-${string}`, string>;
}

/** The dark colour of a festival, for cream words. */
export const stripOf = ({ colours }: Festival) => colours.strip ?? colours.ground;

const ornament = (festival: Festival, kind: "mark" | "trim") => `url(/festivals/ornaments/${festival.ornaments}-${kind}.webp)`;

export function dressingOf(festival: Festival): Dressing {
  const { strip, shelf, occasion, scene, colours } = festival;
  const dark = colours.words === "light";
  return {
    dark,
    greeting: strip,
    badge: shelf.badge,
    slugs: shelf.slugs.slice(0, 2),
    occasion: occasion ?? null,
    picture: (scene && sceneOf(scene.name)?.files) ?? null,
    style: {
      "--festival-ground": colours.ground,
      "--festival-ink": `var(--${dark ? "cream" : "walnut"})`,
      "--festival-accent": colours.accent,
      "--festival-strip": stripOf(festival),
      "--festival-mark": ornament(festival, "mark"),
      "--festival-trim": ornament(festival, "trim"),
    },
  };
}
