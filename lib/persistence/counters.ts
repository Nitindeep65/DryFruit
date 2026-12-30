import { and, between, eq, lt, min, sql, sum } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/lib/db";
import { changeFile, readJsonFile, writeJsonFile } from "@/lib/file-store";
import { counters } from "@/lib/schema";
import { isMissingTable, withTable } from "./with-table";

/**
 * Numbers that only go up, kept per day: visits, clicks, wrong passwords.
 * "visit" and the rest are explained in lib/traffic.ts, "sign-in" in lib/sign-in-limit.ts,
 * "coupon" counts the orders that used a discount code, "found" the pages that a search has led to.
 */
export type Kind = "visit" | "device" | "page" | "click" | "step" | "sign-in" | "coupon" | "found";
export type Count = { kind: Kind; name: string; count: number };
export type DayCount = Count & { day: string };

const FILE = "counters.json";
type CountersFile = Record<string, Partial<Record<Kind, Record<string, number>>>>;

const TABLE = "create table if not exists counters (day date not null, kind varchar(20) not null, name varchar(160) not null, count integer not null, primary key (day, kind, name))";

/** Adds to the numbers of this day and returns the new totals. Name each kind and name once. */
export async function addCounts(day: string, counts: Count[]): Promise<Count[]> {
  if (counts.length === 0) return [];
  if (isDatabaseConfigured && db) {
    const store = db;
    // In a fixed order, so two visitors never wait for each other's rows.
    const rows = counts.map((count) => ({ day, ...count })).sort((a, b) => `${a.kind} ${a.name}`.localeCompare(`${b.kind} ${b.name}`));
    const saved = await withTable(TABLE, () =>
      store.insert(counters).values(rows)
        .onConflictDoUpdate({ target: [counters.day, counters.kind, counters.name], set: { count: sql`${counters.count} + excluded.count` } })
        .returning({ kind: counters.kind, name: counters.name, count: counters.count })
    );
    return saved as Count[];
  }
  return changeFile(FILE, async () => {
    const file = await readJsonFile<CountersFile>(FILE, {});
    const today = (file[day] ??= {});
    const totals = counts.map(({ kind, name, count }) => {
      const names = (today[kind] ??= {});
      names[name] = (names[name] ?? 0) + count;
      return { kind, name, count: names[name] };
    });
    await writeJsonFile(FILE, file);
    return totals;
  });
}

/** All numbers from one day to another, both included. Without those about signing in. */
export async function readCounts(from: string, until: string): Promise<DayCount[]> {
  if (isDatabaseConfigured && db) {
    const rows = await db.select().from(counters)
      .where(and(between(counters.day, from, until), sql`${counters.kind} <> 'sign-in'`))
      .catch((error) => {
        if (isMissingTable(error)) return [];
        throw error;
      });
    return rows as DayCount[];
  }
  const file = await readJsonFile<CountersFile>(FILE, {});
  return Object.entries(file)
    .filter(([day]) => from <= day && day <= until)
    .flatMap(([day, kinds]) =>
      Object.entries(kinds)
        .filter(([kind]) => kind !== "sign-in")
        .flatMap(([kind, names]) => Object.entries(names ?? {}).map(([name, count]) => ({ day, kind: kind as Kind, name, count })))
    );
}

/** The totals of one kind over all days, by name. */
export async function totalsOf(kind: Kind): Promise<Record<string, number>> {
  if (isDatabaseConfigured && db) {
    const rows = await db.select({ name: counters.name, count: sum(counters.count) }).from(counters).where(eq(counters.kind, kind)).groupBy(counters.name).catch((error) => {
      if (isMissingTable(error)) return [];
      throw error;
    });
    return Object.fromEntries(rows.map(({ name, count }) => [name, Number(count)]));
  }
  const totals: Record<string, number> = {};
  for (const kinds of Object.values(await readJsonFile<CountersFile>(FILE, {}))) {
    for (const [name, count] of Object.entries(kinds[kind] ?? {})) totals[name] = (totals[name] ?? 0) + count;
  }
  return totals;
}

/** The first day with a visit, or null while nobody has been counted. */
export async function countingSince(): Promise<string | null> {
  if (isDatabaseConfigured && db) {
    const [row] = await db.select({ day: min(counters.day) }).from(counters).where(eq(counters.kind, "visit")).catch((error) => {
      if (isMissingTable(error)) return [];
      throw error;
    });
    return row?.day ?? null;
  }
  const file = await readJsonFile<CountersFile>(FILE, {});
  return Object.keys(file).filter((day) => file[day].visit).sort()[0] ?? null;
}

/** Takes one number away. */
export async function forgetCount(day: string, kind: Kind, name: string) {
  if (isDatabaseConfigured && db) {
    await db.delete(counters).where(and(eq(counters.day, day), eq(counters.kind, kind), eq(counters.name, name)));
    return;
  }
  await changeFile(FILE, async () => {
    const file = await readJsonFile<CountersFile>(FILE, {});
    delete file[day]?.[kind]?.[name];
    await writeJsonFile(FILE, file);
  });
}

/** Takes away all numbers of a kind from before `day`. */
export async function forgetBefore(day: string, kind: Kind) {
  if (isDatabaseConfigured && db) {
    await db.delete(counters).where(and(eq(counters.kind, kind), lt(counters.day, day)));
    return;
  }
  await changeFile(FILE, async () => {
    const file = await readJsonFile<CountersFile>(FILE, {});
    for (const each of Object.keys(file)) if (each < day) delete file[each][kind];
    await writeJsonFile(FILE, file);
  });
}
