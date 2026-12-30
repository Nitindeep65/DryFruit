import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/lib/db";
import { pictures } from "@/lib/schema";
import { isMissingTable, withTable } from "./with-table";

/** What may be uploaded. The type comes from this list, so a web page or an SVG can never be stored. */
export const PICTURE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

const TABLE = "create table if not exists pictures (id varchar(40) primary key, type varchar(20) not null, data text not null, created_at timestamp not null default now())";

/**
 * Keeps a picture and returns its address. The live site cannot write files, so there it goes
 * into the database. On a computer without a database it is a file in public/uploads.
 */
export async function savePicture(type: string, bytes: Buffer): Promise<string> {
  if (!Object.hasOwn(PICTURE_TYPES, type)) throw new Error("Not a picture");
  const name = `${randomUUID()}.${PICTURE_TYPES[type]}`;
  if (isDatabaseConfigured && db) {
    const store = db;
    await withTable(TABLE, () => store.insert(pictures).values({ id: name, type, data: bytes.toString("base64") }));
    return `/api/pictures/${name}`;
  }
  const folder = path.join(process.cwd(), "public", "uploads");
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, name), bytes);
  return `/uploads/${name}`;
}

export async function readPicture(id: string): Promise<{ type: string; bytes: Buffer } | null> {
  if (!isDatabaseConfigured || !db || !/^[\w-]{36}\.\w{3,4}$/.test(id)) return null;
  const [found] = await db.select().from(pictures).where(eq(pictures.id, id)).catch((error) => {
    if (isMissingTable(error)) return [];
    throw error;
  });
  return found && Object.hasOwn(PICTURE_TYPES, found.type) ? { type: found.type, bytes: Buffer.from(found.data, "base64") } : null;
}
