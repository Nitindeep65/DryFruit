import { randomUUID } from "crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "fs/promises";
import path from "path";

const LOCAL_DATA_DIR = path.join(process.cwd(), "data");
const TMP_DATA_DIR = process.env.FILE_STORE_DIR?.trim() || "/tmp/dry-fruit-data";

let resolvedDataDir: string | null = null;

async function resolveDataDir() {
  if (resolvedDataDir) return resolvedDataDir;

  const isProduction = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
  const candidates = isProduction ? [TMP_DATA_DIR] : [LOCAL_DATA_DIR, TMP_DATA_DIR].filter(Boolean);

  for (const candidate of candidates) {
    try {
      await mkdir(candidate, { recursive: true });
      const probePath = path.join(/*turbopackIgnore: true*/ candidate, `.write-test-${process.pid}-${Date.now()}`);
      await writeFile(probePath, "ok", "utf-8");
      await unlink(probePath).catch(() => {});
      resolvedDataDir = candidate;
      return candidate;
    } catch {
      // Try the next candidate.
    }
  }

  resolvedDataDir = TMP_DATA_DIR;
  await mkdir(resolvedDataDir, { recursive: true });
  return resolvedDataDir;
}

// The "turbopackIgnore" notes stop the build from adding the whole project, data included, to the server.
async function filePath(filename: string) {
  return path.join(/*turbopackIgnore: true*/ await resolveDataDir(), filename);
}

/** Gives `defaultValue` when the file does not exist yet. */
export async function readJsonFile<T>(filename: string, defaultValue: T): Promise<T> {
  let raw: string;
  try {
    raw = await readFile(await filePath(filename), "utf-8");
  } catch (error) {
    // Any other problem must not replace a file that holds orders or payments.
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return defaultValue;
  }
  return JSON.parse(raw) as T;
}

/** Writes beside the file and then swaps, so nobody reads half a file. */
export async function writeJsonFile<T>(filename: string, data: T): Promise<void> {
  const target = await filePath(filename);
  const draft = `${target}.${randomUUID()}.tmp`;
  await writeFile(draft, JSON.stringify(data, null, 2), "utf-8");
  await rename(draft, target);
}

// Kept on globalThis, because the build can give each route its own copy of this module.
const queues = ((globalThis as { fileQueues?: Map<string, Promise<unknown>> }).fileQueues ??= new Map());

/**
 * Runs one change to a file at a time. Reading, changing and saving takes a moment,
 * and without this two changes at once would lose one of them. Do not nest.
 */
export function changeFile<T>(filename: string, change: () => Promise<T>): Promise<T> {
  const result = (queues.get(filename) ?? Promise.resolve()).then(change);
  queues.set(filename, result.catch(() => {}));
  return result;
}
