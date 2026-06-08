# Setup Recommendations Feature - URGENT FIX

## The Problem

You're getting 500 errors because the recommendations database tables don't exist yet.

## The Solution (5 minutes)

### Step 1: Go to Neon Dashboard

1. Open: https://console.neon.tech
2. Login to your account
3. Select your ValleyNuts database project
4. Click "SQL Editor" in the left sidebar

### Step 2: Run the Migration

1. Open the file: `migrations/add-recommendations-tables.sql`
2. **Copy the ENTIRE contents** (all ~180 lines)
3. Paste into the Neon SQL Editor
4. Click the green "Run" button (or press Cmd+Enter)

### Step 3: Verify It Worked

You should see output like:

```
table_name              | row_count
------------------------+-----------
user_events            | 0
product_associations   | 3
user_recommendations   | 0
seasonal_bundles       | 0
```

If you see this, the tables were created successfully! ✅

### Step 4: Refresh Your Site

1. Go to https://www.valleynuts.shop
2. The 500 errors should be gone
3. Browse a product page - you should see "Frequently Bought Together" section
4. The homepage will show recommendations (after you browse a few products)

## What This Does

Creates 4 new tables:
- `user_events` - Tracks product views, cart additions, purchases
- `product_associations` - Stores "frequently bought together" data
- `user_recommendations` - Personalized recommendations per user
- `seasonal_bundles` - Festival gift bundles

Plus some sample data so recommendations work immediately.

## Troubleshooting

### "relation 'products' does not exist"

Your main database isn't set up. Run `schema.sql` first, then come back to this.

### "permission denied"

Make sure you're logged into the correct Neon account with database admin access.

### Still getting 500 errors after migration

1. Check Vercel logs for the actual error
2. Make sure DATABASE_URL environment variable is set in Vercel
3. Try redeploying: `git push` will trigger automatic deploy

## Need Help?

Check the migration file location:
```
/migrations/add-recommendations-tables.sql
```

This file is ready to copy-paste directly into Neon SQL Editor.
