import { db, isDatabaseConfigured } from "@/lib/db";
import { orders, orderItems, products, users } from "@/lib/schema";
import { eq, gte, desc, sql as drizzleSql } from "drizzle-orm";
import * as orderPersistence from "./orders";
import * as productPersistence from "./products";
import * as customerPersistence from "./customers";
import { safeError } from "@/lib/safe-error";

const CATEGORY_COLORS: Record<string, string> = {
  nuts: "#C17F59",
  "dried-fruits": "#D4A574",
  seeds: "#6B8E6B",
  mixes: "#8B7355",
  "nut-butters": "#8B7355",
  "gift-boxes": "#E07A5F",
};

/** The cities with the most orders. `total` is in paise, the result in rupees. */
function salesByCity(list: { shippingAddress: unknown; total: number }[]) {
  const cities = new Map<string, { city: string; orders: number; revenue: number }>();
  for (const order of list) {
    const name = (order.shippingAddress as { city?: unknown } | null)?.city;
    if (typeof name !== "string" || !name.trim()) continue;
    const key = name.trim().toLowerCase();
    const entry = cities.get(key) ?? { city: name.trim(), orders: 0, revenue: 0 };
    entry.orders += 1;
    entry.revenue += order.total / 100;
    cities.set(key, entry);
  }
  return [...cities.values()].sort((a, b) => b.orders - a.orders).slice(0, 8);
}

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
      const dbOrders = await db
        .select({ guestEmail: orders.guestEmail, shippingAddress: orders.shippingAddress, total: orders.total })
        .from(orders);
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
        date: drizzleSql<string>`DATE(${orders.createdAt})`,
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
          const formattedDate = new Date(row.date).toISOString().slice(0, 10);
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
        cityData: salesByCity(dbOrders),
        source: "database" as const,
      };
    } catch (e) {
      // Do not fall through: the file store holds sample orders, not real ones.
      console.error("Analytics DB error:", safeError(e));
      throw e;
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
    revenueByDay: salesByDay(orderList, days),
    lowStockProducts,
    categoryBreakdown,
    cityData: salesByCity(orderList),
    source: "file" as const,
  };
}

function salesByDay(orderList: Awaited<ReturnType<typeof orderPersistence.listOrders>>["orders"], days: number) {
  const byDate = new Map<string, { date: string; revenue: number; orders: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const date = d.toISOString().slice(0, 10);
    byDate.set(date, { date, revenue: 0, orders: 0 });
  }

  for (const o of orderList) {
    if (o.orderStatus === "cancelled" || !o.createdAt) continue;
    const entry = byDate.get(new Date(o.createdAt).toISOString().slice(0, 10));
    if (!entry) continue;
    entry.revenue += o.total / 100;
    entry.orders += 1;
  }
  return [...byDate.values()];
}
