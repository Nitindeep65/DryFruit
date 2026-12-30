import { getAnalytics } from "../lib/persistence/analytics";
import { listCustomers } from "../lib/persistence/customers";

async function main() {
  try {
    console.log("=== Testing getAnalytics ===");
    const analytics = await getAnalytics(30);
    console.log("Sales:", JSON.stringify({ orders: analytics.sales.orders, revenue: analytics.sales.revenue }, null, 2));
    console.log("Traffic:", JSON.stringify({ since: analytics.since, visits: analytics.traffic.visits }, null, 2));
    console.log("Recent Orders count:", analytics.recentOrders.length);
    console.log("Days:", analytics.sales.perDay.length);

    console.log("\n=== Testing listCustomers ===");
    const customersResult = await listCustomers();
    console.log("Source:", customersResult.source);
    console.log("Total Customers count:", customersResult.customers.length);
  } catch (error) {
    console.error("Verification failed:", error instanceof Error ? error.message : error);
  }
}

main();
