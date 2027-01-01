import { festivals } from "./calendar";
import type { Festival, FestivalChange, FestivalDates, FestivalSwitches } from "./types";

export { festivals };
export { NO_SWITCHES } from "./types";
export { dressingOf, stripOf, type Dressing } from "./dressing";
export type { Festival, FestivalChange, FestivalDates, FestivalSwitches } from "./types";

/** Today in India as "2027-01-12". A server may stand in another time zone. */
export const todayInIndia = (now = new Date()) => now.toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });

const DAY_MS = 24 * 60 * 60 * 1000;
const daysBetween = (first: string, last: string) => (Date.parse(last) - Date.parse(first)) / DAY_MS;

/**
 * The year a festival greets: that of its nearest dates, so it stays right when the owner leaves a banner on for longer.
 * A New Year banner that ends in the last days of December greets the next year.
 */
function yearOf({ dates }: Festival, day: string) {
  const away = ({ from, until }: FestivalDates) => Math.max(daysBetween(day, from), daysBetween(until, day), 0);
  const nearest = [...dates].sort((a, b) => away(a) - away(b))[0];
  return nearest?.day?.slice(0, 4) ?? String(new Date(Date.parse(nearest?.until ?? day) + 7 * DAY_MS).getUTCFullYear());
}

/**
 * The calendar with the dates and words that the owner has changed, and with the year in its place.
 * Every page uses this, not the bare calendar.
 */
export const festivalsWith = ({ changes }: Pick<FestivalSwitches, "changes">, day = todayInIndia()): Festival[] =>
  festivals.map((festival) => {
    const { dates, ...words } = changes[festival.id] ?? {};
    // The same festival comes about a year later again, and those dates still count.
    const others = festival.dates.filter((each) => !dates || Math.abs(daysBetween(each.from, dates.from)) > 180);
    const mine: Festival = { ...festival, ...words, dates: dates ? [...others, dates] : festival.dates };
    const dated = (text: string) => text.replaceAll("{year}", yearOf(mine, day));
    return {
      ...mine, strip: dated(mine.strip), title: dated(mine.title), text: dated(mine.text),
      ...(mine.scene && { scene: { ...mine.scene, name: dated(mine.scene.name) } }),
    };
  });

export const WORDS_AT_MOST = { strip: 60, title: 40, text: 200 } as const;
const isDay = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

/** What is wrong with a change, by the name of the field. */
export function findChangeErrors({ dates, ...words }: FestivalChange): Partial<Record<"from" | "until" | "day" | keyof typeof WORDS_AT_MOST, string>> {
  const errors: ReturnType<typeof findChangeErrors> = {};
  if (dates) {
    const { from, until, day } = dates;
    if (!isDay(from)) errors.from = "Choose the first day.";
    if (!isDay(until)) errors.until = "Choose the last day.";
    else if (!errors.from && until < from) errors.until = "The last day cannot be before the first.";
    else if (!errors.from && daysBetween(from, until) > 60) errors.until = "A banner can stand for 60 days at most.";
    if (day !== undefined && !(isDay(day) && !errors.from && !errors.until && day >= from && day <= until)) errors.day = "The festival has to be between the first and the last day.";
  }
  for (const [name, most] of Object.entries(WORDS_AT_MOST) as [keyof typeof WORDS_AT_MOST, number][]) {
    const word: unknown = words[name];
    if (word === undefined) continue;
    if (typeof word !== "string" || !word.trim()) errors[name] = "Write something here.";
    else if (word.length > most) errors[name] = `Use ${most} letters at most.`;
  }
  return errors;
}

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
export function pickFestival(day: string, { allOff, choices, changes }: FestivalSwitches, from: Festival[] = festivalsWith({ changes }, day)): Festival | null {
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
