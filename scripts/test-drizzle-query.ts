import { db } from "../lib/db";
import { orders } from "../lib/schema";

async function main() {
  try {
    console.log("Checking database connection...");
    const result = await db?.query.orders.findMany({
      limit: 5,
      with: { items: true },
    } as any);
    console.log("Query completed successfully!");
    console.log("Result:", JSON.stringify(result, null, 2));
  } catch (error: any) {
    console.error("Query failed:", error.message);
    if (error.stack) {
      console.error(error.stack);
    }
  }
}

main();
