import { sql } from "drizzle-orm";
import { db } from "@/lib/db";

const code = (error: unknown) => ((error as { cause?: unknown })?.cause as { code?: string })?.code ?? (error as { code?: string })?.code;
export const isMissingTable = (error: unknown) => code(error) === "42P01";

/** The live database gets a new table with its first row, so nobody has to set it up. */
export async function withTable<T>(create: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (!isMissingTable(error)) throw error;
    // Two servers may both get here. The second one finds the table made, or fails and then finds it.
    await db!.execute(sql.raw(create)).catch(() => {});
    return run();
  }
}
