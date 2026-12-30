import type { ComponentType } from "react";
import type { FestivalLook } from "@/lib/festivals/types";
import { Blossom } from "./blossom";
import { Bonfire } from "./bonfire";
import { Colours } from "./colours";
import { Fireworks } from "./fireworks";
import { Kites } from "./kites";
import { Lanterns } from "./lanterns";
import { Marigolds } from "./marigolds";
import { Crescent, Moon } from "./moon";
import { Peacock } from "./peacock";
import { Pennants } from "./pennants";
import { Petals } from "./petals";
import { Rakhi } from "./rakhi";
import { Snow } from "./snow";
import { StringLights } from "./string-lights";

/**
 * The decoration of each festival. It fills the banner behind the words, so on
 * phones it stays in the top 5.5rem, and on computers out of the left middle.
 */
export const LOOKS: Record<FestivalLook, ComponentType> = {
  snow: Snow,
  "string-lights": StringLights,
  fireworks: Fireworks,
  bonfire: Bonfire,
  kites: Kites,
  pennants: Pennants,
  lanterns: Lanterns,
  moon: Moon,
  crescent: Crescent,
  colours: Colours,
  blossom: Blossom,
  rakhi: Rakhi,
  peacock: Peacock,
  marigolds: Marigolds,
  petals: Petals,
};

/** The ones with something that moves. They get a button to stop it. */
export const MOVING: ReadonlySet<FestivalLook> = new Set<FestivalLook>([
  "snow", "string-lights", "fireworks", "bonfire", "kites", "lanterns", "blossom", "peacock", "petals",
]);
