import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

async function run() {
  try {
    const products = await sql`SELECT COUNT(*) as count FROM products`;
    const users = await sql`SELECT COUNT(*) as count FROM users`;
    const orders = await sql`SELECT COUNT(*) as count FROM orders`;
    const orderItems = await sql`SELECT COUNT(*) as count FROM order_items`;
    
    console.log("DB Counts:");
    console.log(`Products: ${products[0].count}`);
    console.log(`Users (Customers): ${users[0].count}`);
    console.log(`Orders: ${orders[0].count}`);
    console.log(`Order Items: ${orderItems[0].count}`);
    
    console.log("\nRecent Orders:");
    const recent = await sql`SELECT id, order_number, total, order_status, created_at FROM orders LIMIT 3`;
    console.log(recent);
  } catch (e) {
    console.error("DB error:", e instanceof Error ? e.message : e);
  }
}
run();
