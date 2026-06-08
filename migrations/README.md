# Database Migrations

## Add Recommendations Tables

### Option 1: Run in Neon Dashboard (Easiest)

1. Go to your Neon dashboard: https://console.neon.tech
2. Select your project and database
3. Click on "SQL Editor" in the sidebar
4. Copy the entire contents of `add-recommendations-tables.sql`
5. Paste into the SQL Editor
6. Click "Run" button
7. Verify the tables were created (should see output with table names and row counts)

### Option 2: Run via psql command line

If you have `psql` installed:

```bash
psql $DATABASE_URL -f migrations/add-recommendations-tables.sql
```

### Option 3: Run via environment variable

```bash
psql "postgresql://[user]:[password]@[host]/[database]?sslmode=require" -f migrations/add-recommendations-tables.sql
```

## Verify Tables Exist

Run this query in Neon SQL Editor to check:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('user_events', 'product_associations', 'user_recommendations', 'seasonal_bundles');
```

Should return 4 rows if all tables were created successfully.

## Troubleshooting

### Error: relation "products" does not exist

This means your main tables aren't set up. Run the complete `schema.sql` first.

### Error: permission denied

Make sure you're using a database user with CREATE TABLE permissions.

### Tables already exist

The migration uses `CREATE TABLE IF NOT EXISTS` so it's safe to run multiple times.
