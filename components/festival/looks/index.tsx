import type { ComponentType } from "react";
import type { FestivalLook } from "@/lib/festivals/types";
import { Blossom } from "./blossom";
import { Fireworks } from "./fireworks";
import { Kites } from "./kites";
import { Petals } from "./petals";
import { Powder } from "./powder";
import { Snow } from "./snow";
import { Sparks } from "./sparks";
import { Stars } from "./stars";

/**
 * What moves in the banner of each festival, over the picture and behind the words. The things that say
 * which festival it is stand in the picture and in the garland, so this stays light: a few small parts.
 * The other drawings in this folder are of the first version, from before the pictures. Nothing uses them.
 */
export const LOOKS: Record<FestivalLook, ComponentType> = {
  snow: Snow, fireworks: Fireworks, sparks: Sparks, kites: Kites, petals: Petals, stars: Stars, powder: Powder, blossom: Blossom,
};
