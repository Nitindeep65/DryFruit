import { db, isDatabaseConfigured } from "@/lib/db";
import { orders, orderItems, products, users } from "@/lib/schema";
import { eq, gte, desc, sql as drizzleSql } from "drizzle-orm";
import * as orderPersistence from "./orders";
import * as productPersistence from "./products";
import * as customerPersistence from "./customers";

function sampleData() {
  return {
    overview: {
      totalOrders: 1234,
      totalRevenue: 456789.5,
      totalCustomers: 892,
      totalProducts: 24,
      avgOrderValue: 370.15,
      pendingOrders: 12,
    },
    ordersByStatus: [
      { status: "delivered", count: 892 },
      { status: "processing", count: 156 },
      { status: "pending", count: 98 },
      { status: "shipped", count: 88 },
    ],
    recentOrders: [
      { id: 1, orderNumber: "VN-0001", total: 1299, status: "delivered", customerName: "Priya S.", createdAt: new Date().toISOString() },
      { id: 2, orderNumber: "VN-0002", total: 2599, status: "processing", customerName: "Rahul M.", createdAt: new Date().toISOString() },
      { id: 3, orderNumber: "VN-0003", total: 899, status: "pending", customerName: "Guest", createdAt: new Date().toISOString() },
    ],
    topProducts: [
      { name: "Kashmiri Walnuts", totalSold: 456, revenue: 181544 },
      { name: "Premium Almonds", totalSold: 389, revenue: 233489 },
    ],
    revenueByDay: [
      { date: "2026-05-20", revenue: 15420, orders: 12 },
      { date: "2026-05-21", revenue: 23150, orders: 18 },
      { date: "2026-05-22", revenue: 18900, orders: 15 },
    ],
    lowStockProducts: [],
    categoryBreakdown: [
      { name: "Nuts", value: 35, color: "#C17F59" },
      { name: "Dried Fruits", value: 25, color: "#D4A574" },
      { name: "Seeds", value: 15, color: "#6B8E6B" },
      { name: "Mixes", value: 15, color: "#8B7355" },
      { name: "Gifts", value: 10, color: "#E07A5F" },
    ],
    activityFeed: [],
  };
}

const CATEGORY_COLORS: Record<string, string> = {
  nuts: "#C17F59",
  "dried-fruits": "#D4A574",
  seeds: "#6B8E6B",
  mixes: "#8B7355",
  "nut-butters": "#8B7355",
  "gift-boxes": "#E07A5F",
};

export async function getAnalytics(days = 30) {
  if (isDatabaseConfigured && db) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const totalOrders = await db.$count(orders);
      const revenueResult = await db.select({
        total: drizzleSql`SUM(${orders.total})`.mapWith(Number),
      }).from(orders);
      const totalRevenue = (revenueResult[0]?.total || 0) / 100;

      // Get unique customer emails across registered users and guest checkouts
      const dbUsers = await db.select({ email: users.email }).from(users);
      const dbOrders = await db.select({ guestEmail: orders.guestEmail }).from(orders);
      const uniqueEmails = new Set<string>();
      dbUsers.forEach(u => uniqueEmails.add(u.email.toLowerCase()));
      dbOrders.forEach(o => {
        if (o.guestEmail) uniqueEmails.add(o.guestEmail.toLowerCase());
      });
      const totalCustomers = uniqueEmails.size;

      const totalProducts = await db.$count(products);

      const ordersByStatus = await db.select({
        status: orders.orderStatus,
        count: drizzleSql`COUNT(*)`.mapWith(Number),
      }).from(orders).groupBy(orders.orderStatus);

      const recentOrders = await db.query.orders.findMany({
        orderBy: desc(orders.createdAt),
        limit: 5,
        with: { items: true },
      });

      const topProducts = await db.select({
        name: orderItems.productName,
        totalSold: drizzleSql`SUM(${orderItems.quantity})`.mapWith(Number),
        revenue: drizzleSql`SUM(${orderItems.total})`.mapWith(Number),
      }).from(orderItems).groupBy(orderItems.productName).orderBy(drizzleSql`SUM(${orderItems.quantity}) DESC`).limit(5);

      const revenueByDayRaw = await db.select({
        date: drizzleSql`DATE(${orders.createdAt})`,
        revenue: drizzleSql`SUM(${orders.total})`.mapWith(Number),
        orders: drizzleSql`COUNT(*)`.mapWith(Number),
      }).from(orders).where(gte(orders.createdAt, startDate)).groupBy(drizzleSql`DATE(${orders.createdAt})`);

      // Pad revenue data for the chart so it is a continuous time-series
      const dateMap: Record<string, { date: string; revenue: number; orders: number }> = {};
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().slice(0, 10);
        dateMap[dateStr] = { date: dateStr, revenue: 0, orders: 0 };
      }

      for (const row of revenueByDayRaw) {
        if (row.date) {
          const formattedDate = new Date(row.date as any).toISOString().slice(0, 10);
          if (dateMap[formattedDate]) {
            dateMap[formattedDate].revenue = row.revenue / 100;
            dateMap[formattedDate].orders = row.orders;
          } else {
            dateMap[formattedDate] = { date: formattedDate, revenue: row.revenue / 100, orders: row.orders };
          }
        }
      }

      const revenueByDay = Object.values(dateMap).sort((a, b) => a.date.localeCompare(b.date));

      const lowStockProducts = await db.select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        inStock: products.inStock,
      }).from(products).where(eq(products.inStock, false)).limit(5);

      const categoryCounts = await db.select({
        category: products.category,
        count: drizzleSql`COUNT(*)`.mapWith(Number),
      }).from(products).groupBy(products.category);

      const totalCat = categoryCounts.reduce((a, b) => a + b.count, 0) || 1;
      const categoryBreakdown = categoryCounts.map((c) => ({
        name: c.category.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase()),
        value: Math.round((c.count / totalCat) * 100),
        color: CATEGORY_COLORS[c.category] || "#C17F59",
      }));

      const pendingOrders = ordersByStatus.find((s) => s.status === "pending")?.count || 0;

      return {
        overview: {
          totalOrders,
          totalRevenue,
          totalCustomers,
          totalProducts,
          avgOrderValue: totalOrders > 0 ? Number((totalRevenue / totalOrders).toFixed(2)) : 0,
          pendingOrders,
        },
        ordersByStatus,
        recentOrders: recentOrders.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          total: o.total / 100,
          status: o.orderStatus ?? "pending",
          customerName: o.guestName || "Guest",
          createdAt: o.createdAt?.toISOString() || new Date().toISOString(),
          firstProduct: o.items?.[0]?.productName || "—",
        })),
        topProducts: topProducts.map((p) => ({ ...p, revenue: p.revenue / 100 })),
        revenueByDay,
        lowStockProducts,
        categoryBreakdown,
        source: "database" as const,
      };
    } catch (e) {
      console.error("Analytics DB error:", e);
    }
  }

  const { orders: orderList } = await orderPersistence.listOrders({ limit: 200 });
  const { products: productList } = await productPersistence.listProducts({ limit: 200 });
  const { customers } = await customerPersistence.listCustomers();

  const totalRevenue = orderList
    .filter((o) => o.orderStatus !== "cancelled")
    .reduce((sum, o) => sum + o.total / 100, 0);

  const statusCounts: Record<string, number> = {};
  for (const o of orderList) {
    const status = String(o.orderStatus ?? "pending");
    statusCounts[status] = (statusCounts[status] || 0) + 1;
  }

  const productSales: Record<string, { name: string; totalSold: number; revenue: number }> = {};
  for (const o of orderList) {
    for (const item of o.items || []) {
      if (!productSales[item.productName]) {
        productSales[item.productName] = { name: item.productName, totalSold: 0, revenue: 0 };
      }
      productSales[item.productName].totalSold += item.quantity;
      productSales[item.productName].revenue += item.total / 100;
    }
  }

  const categoryCounts: Record<string, number> = {};
  for (const p of productList) {
    categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
  }
  const totalCat = Object.values(categoryCounts).reduce((a, b) => a + b, 0) || 1;
  const categoryBreakdown = Object.entries(categoryCounts).map(([name, count]) => ({
    name: name.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    value: Math.round((count / totalCat) * 100),
    color: CATEGORY_COLORS[name] || "#C17F59",
  }));

  const lowStockProducts = productList
    .filter((p) => !p.inStock || p.variants?.every((v) => !v.inStock))
    .slice(0, 5)
    .map((p) => ({ id: p.id, name: p.name, slug: p.slug, inStock: !!p.inStock }));

  return {
    overview: {
      totalOrders: orderList.length,
      totalRevenue,
      totalCustomers: customers.length,
      totalProducts: productList.length,
      avgOrderValue: orderList.length ? Number((totalRevenue / orderList.length).toFixed(2)) : 0,
      pendingOrders: statusCounts.pending || 0,
    },
    ordersByStatus: Object.entries(statusCounts).map(([status, count]) => ({ status, count })),
    recentOrders: orderList.slice(0, 5).map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      total: o.total / 100,
      status: o.orderStatus,
      customerName: o.guestName || "Guest",
      createdAt: o.createdAt,
      firstProduct: o.items?.[0]?.productName,
    })),
    topProducts: Object.values(productSales)
      .sort((a, b) => b.totalSold - a.totalSold)
      .slice(0, 5),
    revenueByDay: buildWeeklyRevenue(orderList),
    lowStockProducts,
    categoryBreakdown,
    source: "file" as const,
  };
}

function buildWeeklyRevenue(orderList: Awaited<ReturnType<typeof orderPersistence.listOrders>>["orders"]) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const map: Record<string, { revenue: number; orders: number }> = {};
  for (const d of days) map[d] = { revenue: 0, orders: 0 };

  for (const o of orderList) {
    if (o.orderStatus === "cancelled") continue;
    const day = days[new Date(o.createdAt || Date.now()).getDay()];
    map[day].revenue += o.total / 100;
    map[day].orders += 1;
  }

  return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
    day,
    revenue: map[day].revenue,
    orders: map[day].orders,
  }));
}

export { sampleData };
