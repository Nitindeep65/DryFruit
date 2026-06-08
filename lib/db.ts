import { neon } from '@neondatabase/serverless';
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as schema from './schema';

export type AppDatabase = NeonHttpDatabase<typeof schema>;

// Resolve DATABASE_URL — Vercel sometimes strips query params, so we normalise it
function resolveDbUrl(): string | undefined {
  const raw = process.env.DATABASE_URL?.trim();
  if (!raw) return undefined;

  try {
    const url = new URL(raw);

    // Neon requires sslmode=require on the serverless driver
    if (!url.searchParams.has('sslmode')) {
      url.searchParams.set('sslmode', 'require');
    }

    // channel_binding=require is only supported by libpq-style drivers,
    // NOT by Neon's HTTP serverless driver — remove it to avoid auth errors
    url.searchParams.delete('channel_binding');

    return url.toString();
  } catch {
    // If the URL can't be parsed, return as-is
    return raw;
  }
}

const databaseUrl = resolveDbUrl();

// Check if database is configured
export const isDatabaseConfigured = !!databaseUrl;

// Create SQL connection only if DATABASE_URL is set
let sql: ReturnType<typeof neon> | null = null;
let db: AppDatabase | null = null;

if (databaseUrl) {
  try {
    sql = neon(databaseUrl);
    db = drizzle(sql, { schema });
    if (process.env.NODE_ENV !== 'production') {
      console.log('[DB] Connected to Neon database ✓');
    }
  } catch (error) {
    console.error('[DB] Failed to initialize database:', error);
  }
} else {
  console.warn('[DB] DATABASE_URL is not set — falling back to file store.');
}

export { sql, db };
