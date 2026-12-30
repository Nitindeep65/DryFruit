import { festivals } from "./calendar";
import type { Festival, FestivalDates, FestivalSwitches } from "./types";

export { festivals };
export { NO_SWITCHES } from "./types";
export type { Festival, FestivalDates, FestivalSwitches } from "./types";

/** Today in India as "2027-01-12". A server may stand in another time zone. */
export const todayInIndia = (now = new Date()) => now.toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });

/** The dates that run on this day, or null. */
export const datesOn = (festival: Festival, day: string): FestivalDates | null =>
  festival.dates.find(({ from, until }) => from <= day && day <= until) ?? null;

/** The dates that run now or come next. Null when nobody has entered next year's yet. */
export const nextDates = (festival: Festival, day: string): FestivalDates | null =>
  festival.dates.filter(({ until }) => until >= day).sort((a, b) => a.from.localeCompare(b.from))[0] ?? null;

/**
 * The one festival to show. What the owner switched on goes first. Otherwise it is
 * the one that began last, so a short festival shows in the middle of a long one.
 */
export function pickFestival(day: string, { allOff, choices }: FestivalSwitches, from: Festival[] = festivals): Festival | null {
  if (allOff) return null;
  const start = (festival: Festival) => (datesOn(festival, day) ?? nextDates(festival, day))?.from ?? "";
  const latest = (list: Festival[]) => list.reduce<Festival | null>((best, next) => (!best || start(next) > start(best) ? next : best), null);
  return (
    latest(from.filter(({ id }) => choices[id] === "on")) ??
    latest(from.filter((festival) => choices[festival.id] !== "off" && datesOn(festival, day)))
  );
}

/** "Wednesday, 10 March" for a festival that is still to come. */
export function festivalDay(festival: Festival, day: string): string | null {
  const next = nextDates(festival, day)?.day;
  if (!next || next <= day) return null;
  return new Date(`${next}T00:00Z`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
}
