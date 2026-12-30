import { db, isDatabaseConfigured } from "@/lib/db";
import { changeFile, readJsonFile, writeJsonFile } from "@/lib/file-store";
import { orderSources } from "@/lib/schema";
import { SOURCES, type Source } from "@/lib/traffic";
import { isMissingTable, withTable } from "./with-table";

/** How the visit of an order began, such as "google", by order number. The live database gets the table with the first order. */
const FILE = "order-sources.json";
const TABLE = "create table if not exists order_sources (order_number varchar(50) primary key, source varchar(20) not null)";

export const isSource = (value: unknown): value is Source => typeof value === "string" && Object.hasOwn(SOURCES, value);

export async function noteOrderSource(orderNumber: string, source: Source) {
  if (!isDatabaseConfigured || !db) {
    return changeFile(FILE, async () => writeJsonFile(FILE, { ...(await readJsonFile<Record<string, string>>(FILE, {})), [orderNumber]: source }));
  }
  const store = db;
  await withTable(TABLE, () => store.insert(orderSources).values({ orderNumber, source }).onConflictDoNothing());
}

/** Orders from before this was noted, and those where the browser did not know, are missing. */
export async function readOrderSources(): Promise<Map<string, Source>> {
  if (!isDatabaseConfigured || !db) {
    return new Map(Object.entries(await readJsonFile<Record<string, unknown>>(FILE, {})).filter((entry): entry is [string, Source] => isSource(entry[1])));
  }
  const rows = await db.select().from(orderSources).catch((error) => {
    if (isMissingTable(error)) return [];
    throw error;
  });
  return new Map(rows.flatMap(({ orderNumber, source }) => (isSource(source) ? [[orderNumber, source] as const] : [])));
}
