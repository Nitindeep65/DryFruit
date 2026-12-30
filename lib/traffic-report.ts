import { CLICKS, DEVICES, OTHER_PAGE, PAGES, SOURCES, STEPS, type Step } from "./traffic";

/** Turns the stored totals into what the admin's Analytics page shows. Days are days in India, as "2026-12-30". */
type Row = { day: string; kind: string; name: string; count: number };
export type Named = { name: string; label: string; count: number };
/** `before` is the same number of days earlier. Null when they were not counted in full, so nothing is compared. */
export type Compared = { now: number; before: number | null };

export type TrafficReport = {
  visits: Compared;
  views: Compared;
  clicks: Compared;
  today: { visits: number; views: number; clicks: number };
  perDay: { day: string; visits: number; views: number; clicks: number }[];
  sources: Named[];
  /** The pages that a search has led to. */
  found: Named[];
  devices: Named[];
  pages: Named[];
  clickList: Named[];
  steps: Record<Step, number>;
};

export function addDays(day: string, days: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** The days of a period that ends today, oldest first. */
export const daysUntil = (today: string, days: number) => Array.from({ length: days }, (_, index) => addDays(today, index - days + 1));

const sum = (rows: Row[]) => rows.reduce((total, { count }) => total + count, 0);

function named(rows: Row[], label: (name: string) => string | undefined): Named[] {
  const totals = new Map<string, number>();
  for (const { name, count } of rows) totals.set(name, (totals.get(name) ?? 0) + count);
  return [...totals]
    .flatMap(([name, count]) => {
      const words = label(name);
      return words ? [{ name, label: words, count }] : [];
    })
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

const of = (words: Record<string, string>) => (name: string) => (Object.hasOwn(words, name) ? words[name] : undefined);

/** `titles` gives products and articles their names, by page address. `since` is the first day that was counted. */
export function trafficReport(rows: Row[], { today, days, since, titles }: { today: string; days: number; since: string | null; titles: Record<string, string> }): TrafficReport {
  const period = daysUntil(today, days);
  const [first] = period;
  const now = rows.filter(({ day }) => day >= first && day <= today);
  const earlier = rows.filter(({ day }) => day < first && day >= addDays(first, -days));
  const isComplete = since !== null && since < addDays(first, -days);
  const kind = (list: Row[], wanted: string) => list.filter((row) => row.kind === wanted);
  const compare = (wanted: string): Compared => ({ now: sum(kind(now, wanted)), before: isComplete ? sum(kind(earlier, wanted)) : null });

  const perDay = period.map((day) => {
    const list = now.filter((row) => row.day === day);
    return { day, visits: sum(kind(list, "visit")), views: sum(kind(list, "page")), clicks: sum(kind(list, "click")) };
  });
  const step = (name: Step) => sum(kind(now, "step").filter((row) => row.name === name));
  const pageLabel = (name: string) => PAGES[name] ?? titles[name] ?? (name === OTHER_PAGE ? "Other pages" : name);
  return {
    visits: compare("visit"),
    views: compare("page"),
    clicks: compare("click"),
    today: perDay[perDay.length - 1],
    perDay,
    sources: named(kind(now, "visit"), of(SOURCES)),
    devices: named(kind(now, "device"), of(DEVICES)),
    // A product that has left the shop keeps its address as its name.
    pages: named(kind(now, "page"), pageLabel),
    found: named(kind(now, "found"), pageLabel),
    clickList: named(kind(now, "click"), of(CLICKS)),
    steps: Object.fromEntries((Object.keys(STEPS) as Step[]).map((name) => [name, step(name)])) as Record<Step, number>,
  };
}
