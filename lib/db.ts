import { neon } from '@neondatabase/serverless';
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as schema from './schema';

export type AppDatabase = NeonHttpDatabase<typeof schema>;

// Check if database is configured
const databaseUrl = process.env.DATABASE_URL;
export const isDatabaseConfigured = !!databaseUrl;

// Create SQL connection only if DATABASE_URL is set
let sql: ReturnType<typeof neon> | null = null;
let db: AppDatabase | null = null;

if (databaseUrl) {
  try {
    sql = neon(databaseUrl);
    db = drizzle(sql, { schema });
  } catch (error) {
    console.error('Failed to initialize database:', error);
  }
}

export { sql, db };
