import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

async function checkTables() {
  try {
    console.log("Checking database tables...\n");

    // Check if recommendations tables exist
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
        AND table_name IN ('user_events', 'product_associations', 'user_recommendations', 'seasonal_bundles')
      ORDER BY table_name;
    `;

    console.log("Recommendation tables found:");
    if (tables.length === 0) {
      console.log("❌ NO TABLES FOUND");
      console.log("\nYou need to run the migration:");
      console.log("1. Go to Neon dashboard: https://console.neon.tech");
      console.log("2. Open SQL Editor");
      console.log("3. Copy contents of migrations/add-recommendations-tables.sql");
      console.log("4. Run the SQL");
    } else {
      tables.forEach((table) => {
        console.log(`✅ ${table.table_name}`);
      });
    }

    // Check products table
    console.log("\nChecking products table:");
    const products = await sql`SELECT COUNT(*) as count FROM products`;
    console.log(`✅ products table exists with ${products[0].count} products`);

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("❌ Error:", message);
    
    if (message.includes('relation "user_events" does not exist')) {
      console.log("\n⚠️  Recommendations tables not created yet!");
      console.log("Run: migrations/add-recommendations-tables.sql in Neon dashboard");
    } else if (message.includes('relation "products" does not exist')) {
      console.log("\n⚠️  Main tables not created yet!");
      console.log("Run: schema.sql in Neon dashboard first");
    }
  }
}

checkTables();
