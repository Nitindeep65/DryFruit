import { mkdir, readFile, unlink, writeFile } from "fs/promises";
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
      const probePath = path.join(candidate, `.write-test-${process.pid}-${Date.now()}`);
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

export async function readJsonFile<T>(filename: string, defaultValue: T): Promise<T> {
  try {
    const filePath = path.join(await resolveDataDir(), filename);
    const raw = await readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    const dataDir = await resolveDataDir();
    const filePath = path.join(dataDir, filename);
    await writeFile(filePath, JSON.stringify(defaultValue, null, 2), "utf-8");
    return defaultValue;
  }
}

export async function writeJsonFile<T>(filename: string, data: T): Promise<void> {
  const dataDir = await resolveDataDir();
  await mkdir(dataDir, { recursive: true });
  await writeFile(path.join(dataDir, filename), JSON.stringify(data, null, 2), "utf-8");
}
