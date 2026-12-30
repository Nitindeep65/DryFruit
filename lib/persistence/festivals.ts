import { cache } from "react";
import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/lib/db";
import { festivals, findChangeErrors, NO_SWITCHES, pickFestival, todayInIndia, type FestivalChange, type FestivalSwitches } from "@/lib/festivals";
import { changeFile, readJsonFile, writeJsonFile } from "@/lib/file-store";
import { heroContent } from "@/lib/schema";

const FILE = "festivals.json";
/** A row of its own in a table that exists already, so the live database needs no change. Not a text for the shop. */
export const SWITCHES_ROW = "festival-switches";

/** Keeps only the known fields, or nothing when one of them is wrong. */
function cleanChange(saved: unknown): FestivalChange | null {
  const { dates, strip, title, text } = Object(saved) as FestivalChange;
  const change: FestivalChange = {
    ...(dates && { dates: { from: dates.from, until: dates.until, ...(dates.day && { day: dates.day }) } }),
    ...(strip && { strip: strip }), ...(title && { title: title }), ...(text && { text: text }),
  };
  return Object.keys(change).length > 0 && Object.keys(findChangeErrors(change)).length === 0 ? change : null;
}

/** Leaves out anything that is not a known festival, choice or change. */
function clean(saved: unknown): FestivalSwitches {
  const { allOff, choices, changes } = (saved ?? {}) as Partial<FestivalSwitches>;
  const known = festivals.flatMap(({ id }) => (choices?.[id] === "on" || choices?.[id] === "off" ? [[id, choices[id]]] : []));
  const changed = festivals.flatMap(({ id }) => {
    const change = cleanChange(changes?.[id]);
    return change ? [[id, change] as const] : [];
  });
  return { allOff: allOff === true, choices: Object.fromEntries(known), changes: Object.fromEntries(changed) };
}

export async function getFestivalSwitches(): Promise<FestivalSwitches> {
  if (!isDatabaseConfigured || !db) return clean(await readJsonFile(FILE, NO_SWITCHES));
  const [row] = await db.select({ text: heroContent.subheadline }).from(heroContent).where(eq(heroContent.key, SWITCHES_ROW));
  return clean(JSON.parse(row?.text || "{}"));
}

export async function changeFestivalSwitches(change: (now: FestivalSwitches) => FestivalSwitches): Promise<FestivalSwitches> {
  if (!isDatabaseConfigured || !db) {
    return changeFile(FILE, async () => {
      const next = clean(change(await getFestivalSwitches()));
      await writeJsonFile(FILE, next);
      return next;
    });
  }
  const next = clean(change(await getFestivalSwitches()));
  const row = { headline: "Switches, dates and words of the festivals. Change them on the Festivals page.", subheadline: JSON.stringify(next), isActive: false, updatedAt: new Date() };
  await db.insert(heroContent).values({ key: SWITCHES_ROW, ...row }).onConflictDoUpdate({ target: heroContent.key, set: row });
  return next;
}

/** The festival for this page, once per request. When the switches cannot be read, none: it may have been switched off. */
export const currentFestival = cache(async () => {
  try {
    return pickFestival(todayInIndia(), await getFestivalSwitches());
  } catch (error) {
    console.error("Error reading the festival switches:", error);
    return null;
  }
});
