import { NextRequest, NextResponse } from 'next/server';
import { getAnalytics } from '@/lib/persistence/analytics';
import * as orderPersistence from '@/lib/persistence/orders';
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '30');
    const data = await getAnalytics(days);

    // Build city breakdown from real orders
    const { orders } = await orderPersistence.listOrders({ limit: 500 });
    const cityMap: Record<string, { orders: number; revenue: number }> = {};
    for (const o of orders) {
      const city = o.shippingAddress?.city || 'Unknown';
      if (!cityMap[city]) cityMap[city] = { orders: 0, revenue: 0 };
      cityMap[city].orders += 1;
      cityMap[city].revenue += Math.round(o.total / 100);
    }
    const cityData = Object.entries(cityMap)
      .map(([city, v]) => ({ city, orders: v.orders, revenue: v.revenue }))
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 8);

    // Build monthly revenue from real orders (last 12 months)
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const monthMap: Record<string, { revenue: number; orders: number; customers: Set<string> }> = {};
    for (const m of monthNames) monthMap[m] = { revenue: 0, orders: 0, customers: new Set() };
    for (const o of orders) {
      if (o.orderStatus === 'cancelled' || !o.createdAt) continue;
      const month = monthNames[new Date(o.createdAt).getMonth()];
      monthMap[month].revenue += Math.round(o.total / 100);
      monthMap[month].orders += 1;
      if (o.guestEmail) monthMap[month].customers.add(o.guestEmail);
    }
    const monthlyData = monthNames.map(m => ({
      month: m,
      revenue: monthMap[m].revenue,
      orders: monthMap[m].orders,
      customers: monthMap[m].customers.size,
      returns: 0,
    }));

    return NextResponse.json({ success: true, data: { ...data, cityData, monthlyData } });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ success: false, error: 'Failed to load analytics' }, { status: 500 });
  }
}
