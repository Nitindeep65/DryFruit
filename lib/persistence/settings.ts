import { cache } from "react";
import { eq } from "drizzle-orm";
import { couponsFrom, type Coupon } from "@/lib/coupons";
import { db, isDatabaseConfigured } from "@/lib/db";
import { changeFile, readJsonFile, writeJsonFile } from "@/lib/file-store";
import { shopSettings } from "@/lib/schema";
import { frontFrom, type FrontWords } from "@/lib/front-words";
import { googleCodeFrom } from "@/lib/search-code";
import { rulesFrom, type ShopRules } from "@/lib/shop-rules";
import { isMissingTable, withTable } from "./with-table";

/** What the owner has set, each under its own name. The live database gets the table with the first save. */
type Name = "rules" | "coupons" | "prices" | "alerts" | "search" | "front";
/** Not data/settings.json: that older file is in git, holds made-up examples and is used by nothing. */
const FILE = "shop-settings.json";
const TABLE = "create table if not exists shop_settings (name varchar(40) primary key, value jsonb not null, updated_at timestamp not null default now())";

export async function readSetting(name: Name): Promise<unknown> {
  if (!isDatabaseConfigured || !db) return (await readJsonFile<Record<string, unknown>>(FILE, {}))[name];
  const [row] = await db.select({ value: shopSettings.value }).from(shopSettings).where(eq(shopSettings.name, name)).catch((error) => {
    if (isMissingTable(error)) return []; // nothing has been saved yet
    throw error;
  });
  return row?.value;
}

export async function saveSetting(name: Name, value: object) {
  if (!isDatabaseConfigured || !db) {
    return changeFile(FILE, async () => writeJsonFile(FILE, { ...(await readJsonFile<Record<string, unknown>>(FILE, {})), [name]: value }));
  }
  const store = db;
  const row = { value, updatedAt: new Date() };
  await withTable(TABLE, () => store.insert(shopSettings).values({ name, ...row }).onConflictDoUpdate({ target: shopSettings.name, set: row }));
}

/** Read once for each page. Fails when the database does, because a wrong fee is worse than an error. */
export const getRules = cache(async (): Promise<ShopRules> => rulesFrom(await readSetting("rules")));
export const saveRules = (rules: ShopRules) => saveSetting("rules", rulesFrom(rules));

export const getCoupons = async (): Promise<Coupon[]> => couponsFrom(await readSetting("coupons"));
export const saveCoupons = (coupons: Coupon[]) => saveSetting("coupons", couponsFrom(coupons));

/** Prices the owner has confirmed although they look unusual, by stock code. A changed price is asked about again. */
export type MeantPrices = Record<string, number>;
export async function getMeantPrices(): Promise<MeantPrices> {
  const saved = Object.entries(Object(await readSetting("prices"))).filter(([, price]) => typeof price === "number");
  return Object.fromEntries(saved) as MeantPrices;
}
export async function confirmPrices(prices: MeantPrices) {
  await saveSetting("prices", { ...(await getMeantPrices()), ...prices });
}

export const getFront = async (): Promise<FrontWords> => frontFrom(await readSetting("front"));
/** Null brings the first words back. */
export const saveFront = (front: FrontWords | null) => saveSetting("front", front ? frontFrom(front) : {});

/** The code that Google looks for on the front page. It can also be set at the host. Not secret: everybody can read it in the page. */
export const getGoogleCode = async (): Promise<string | null> =>
  googleCodeFrom(Object(await readSetting("search")).google) ?? googleCodeFrom(process.env.GOOGLE_SITE_VERIFICATION);
export const saveGoogleCode = (google: string) => saveSetting("search", { google });
