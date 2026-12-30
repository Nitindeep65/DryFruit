import { cache } from "react";
import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/lib/db";
import { festivals, NO_SWITCHES, pickFestival, todayInIndia, type FestivalSwitches } from "@/lib/festivals";
import { changeFile, readJsonFile, writeJsonFile } from "@/lib/file-store";
import { heroContent } from "@/lib/schema";

const FILE = "festivals.json";
/** A row of its own in a table that exists already, so the live database needs no change. Not a text for the shop. */
export const SWITCHES_ROW = "festival-switches";

/** Leaves out anything that is not a known festival or a known choice. */
function clean(saved: unknown): FestivalSwitches {
  const { allOff, choices } = (saved ?? {}) as Partial<FestivalSwitches>;
  const known = festivals.flatMap(({ id }) => (choices?.[id] === "on" || choices?.[id] === "off" ? [[id, choices[id]]] : []));
  return { allOff: allOff === true, choices: Object.fromEntries(known) };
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
  const row = { headline: "On/off switches of the festivals. Change them on the Festivals page.", subheadline: JSON.stringify(next), isActive: false, updatedAt: new Date() };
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
