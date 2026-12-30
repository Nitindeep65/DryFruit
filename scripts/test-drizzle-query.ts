import { db } from "../lib/db";

async function main() {
  try {
    console.log("Checking database connection...");
    const result = await db?.query.orders.findMany({
      limit: 5,
      with: { items: true },
    });
    console.log("Query completed successfully!");
    console.log("Result:", JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Query failed:", error instanceof Error ? error.message : error);
    if (error instanceof Error) {
      console.error(error.stack);
    }
  }
}

main();
