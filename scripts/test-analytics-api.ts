import { getAnalytics } from "../lib/persistence/analytics";
import { listCustomers } from "../lib/persistence/customers";

async function main() {
  try {
    console.log("=== Testing getAnalytics ===");
    const analytics = await getAnalytics(30);
    console.log("Overview:", JSON.stringify(analytics.overview, null, 2));
    console.log("Source:", analytics.source);
    console.log("Recent Orders count:", analytics.recentOrders.length);
    if (analytics.recentOrders.length > 0) {
      console.log("Recent Order 1:", JSON.stringify(analytics.recentOrders[0], null, 2));
    }
    console.log("Revenue By Day count:", analytics.revenueByDay.length);
    
    console.log("\n=== Testing listCustomers ===");
    const customersResult = await listCustomers();
    console.log("Source:", customersResult.source);
    console.log("Total Customers count:", customersResult.customers.length);
    if (customersResult.customers.length > 0) {
      console.log("Customer 1:", JSON.stringify(customersResult.customers[0], null, 2));
    }
  } catch (error) {
    console.error("Verification failed:", error instanceof Error ? error.message : error);
  }
}

main();
