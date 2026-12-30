"use client";

import { downloadCsv } from "@/lib/csv";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  IndianRupee, ShoppingCart, Users, Download, Target,
  BarChart2, PieChart as PieIcon, Activity
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, ComposedChart
} from "recharts";
import { toast } from "sonner";
import { useMounted } from "@/lib/use-mounted";

const daysMap: Record<string, number> = { "7d": 7, "30d": 30, "3m": 90, "12m": 365 };

export default function AnalyticsPage() {
  const mounted = useMounted();
  const [dateRange, setDateRange] = useState("30d");
  const [analytics, setAnalytics] = useState<{
    overview?: { totalRevenue: number; totalOrders: number; totalCustomers: number; avgOrderValue: number };
    topProducts?: { name: string; totalSold: number; revenue: number }[];
    revenueByDay?: { date?: string; day?: string; revenue: number; orders: number }[];
    categoryBreakdown?: { name: string; value: number; color: string }[];
    cityData?: { city: string; orders: number; revenue: number }[];
  } | null>(null);

  useEffect(() => {
    // Ignore a slow answer for a range that is no longer selected.
    let current = true;
    (async () => {
      try {
        const res = await fetch(`/api/admin/analytics?days=${daysMap[dateRange] || 30}`);
        const data = await res.json();
        if (!data.success) throw new Error(data.error);
        if (current) setAnalytics(data.data);
      } catch {
        if (!current) return;
        setAnalytics(null);
        toast.error("Failed to load analytics");
      }
    })();
    return () => {
      current = false;
    };
  }, [dateRange]);

  // Only real figures are shown. Anything missing stays empty.
  const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
  const overview = analytics?.overview;
  const products = (analytics?.topProducts ?? []).map((p) => ({
    name: p.name.length > 12 ? p.name.slice(0, 12) + "…" : p.name,
    fullName: p.name,
    revenue: p.revenue,
    units: p.totalSold,
  }));
  const categories = analytics?.categoryBreakdown ?? [];
  const cities = analytics?.cityData ?? [];
  const daily = (analytics?.revenueByDay ?? []).map((d) => ({
    ...d,
    label: d.date
      ? new Date(`${d.date.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
      : d.day ?? "",
  }));
  const periodRevenue = daily.reduce((sum, d) => sum + d.revenue, 0);
  const periodOrders = daily.reduce((sum, d) => sum + d.orders, 0);
  const bestDay = daily.reduce<(typeof daily)[number] | null>(
    (best, d) => (d.revenue > (best?.revenue ?? 0) ? d : best),
    null
  );

  const kpis = [
    { title: "Total Revenue", value: overview ? rupees(overview.totalRevenue) : "—", icon: IndianRupee, color: "text-terracotta" },
    { title: "Total Orders", value: overview ? String(overview.totalOrders) : "—", icon: ShoppingCart, color: "text-sage" },
    { title: "Avg Order Value", value: overview ? rupees(overview.avgOrderValue) : "—", icon: Target, color: "text-gold" },
    { title: "Customers", value: overview ? String(overview.totalCustomers) : "—", icon: Users, color: "text-earth" },
  ];

  const exportCsv = () =>
    downloadCsv(`valleynuts-sales-${dateRange}`, [["Date", "Revenue (INR)", "Orders"], ...daily.map((d) => [d.date ?? d.day ?? "", d.revenue, d.orders])]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-walnut">Analytics</h1>
          <p className="text-sm text-muted-foreground">Deep insights into your business performance</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white rounded-lg border border-earth/20 p-1">
            {["7d", "30d", "3m", "12m"].map(r => (
              <button key={r} onClick={() => setDateRange(r)}
                className={`text-xs px-3 py-1.5 rounded-md font-medium transition-all ${dateRange === r ? "bg-walnut text-white shadow-sm" : "text-muted-foreground hover:text-walnut"}`}>
                {r}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 h-9 border-earth/20 text-sm" onClick={exportCsv} disabled={!daily.length}>
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((kpi, i) => (
          <motion.div key={kpi.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <Card className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <kpi.icon className={`h-4 w-4 mb-2 ${kpi.color}`} />
                <p className="text-lg font-bold text-walnut leading-none">{kpi.value}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{kpi.title} · all time</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Charts */}
      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList className="bg-white border border-earth/15 p-1 h-auto">
          <TabsTrigger value="revenue" className="text-xs gap-1.5 data-active:bg-walnut data-active:text-white">
            <Activity className="h-3.5 w-3.5" /> Revenue
          </TabsTrigger>
          <TabsTrigger value="products" className="text-xs gap-1.5 data-active:bg-walnut data-active:text-white">
            <BarChart2 className="h-3.5 w-3.5" /> Products
          </TabsTrigger>
          <TabsTrigger value="geography" className="text-xs gap-1.5 data-active:bg-walnut data-active:text-white">
            <PieIcon className="h-3.5 w-3.5" /> Geography
          </TabsTrigger>
        </TabsList>

        {/* Revenue Tab */}
        <TabsContent value="revenue" className="space-y-4">
          <div className="grid lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2 border-0 shadow-sm bg-white">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-walnut text-base">Revenue & Orders</CardTitle>
                    <p className="text-xs text-muted-foreground">Per day, last {daysMap[dateRange]} days</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={daily} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#C17F59" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#C17F59" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe3" vertical={false} />
                        <XAxis dataKey="label" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis yAxisId="left" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis yAxisId="right" orientation="right" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5ddd3", borderRadius: "10px", fontSize: "12px" }} />
                        <Area yAxisId="left" type="monotone" dataKey="revenue" stroke="#C17F59" strokeWidth={2.5} fill="url(#revGrad)" />
                        <Bar yAxisId="right" dataKey="orders" fill="#6B8E6B" opacity={0.6} radius={[3, 3, 0, 0]} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  ) : <div className="h-full bg-cream/30 rounded-lg animate-pulse" />}
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-walnut text-base">Products by Category</CardTitle>
                <p className="text-xs text-muted-foreground">Share of the products in the shop</p>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={categories} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                          {categories.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                        <Tooltip formatter={(v) => [`${v}%`, "Share"]} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : <div className="h-full bg-cream/30 rounded-lg animate-pulse" />}
                </div>
                <div className="space-y-1.5 mt-2">
                  {categories.map(c => (
                    <div key={c.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                        <span className="text-xs text-muted-foreground">{c.name}</span>
                      </div>
                      <span className="text-xs font-semibold text-walnut">{c.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Revenue", value: rupees(periodRevenue), sub: `last ${daysMap[dateRange]} days` },
              { label: "Orders", value: String(periodOrders), sub: `last ${daysMap[dateRange]} days` },
              { label: "Best Day", value: bestDay ? bestDay.label : "—", sub: bestDay ? `${rupees(bestDay.revenue)} revenue` : "no sales yet" },
              { label: "Average per Day", value: rupees(periodRevenue / (daily.length || 1)), sub: "revenue" },
            ].map(s => (
              <Card key={s.label} className="border-0 shadow-sm bg-white">
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-lg font-bold text-walnut">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.sub}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Products Tab */}
        <TabsContent value="products" className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-4">
            <Card className="border-0 shadow-sm bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-walnut text-base">Revenue by Product</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={products} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe3" horizontal={false} />
                        <XAxis type="number" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis type="category" dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} width={60} />
                        <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5ddd3", borderRadius: "10px", fontSize: "12px" }} />
                        <Bar dataKey="revenue" fill="#C17F59" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : <div className="h-full bg-cream/30 rounded-lg animate-pulse" />}
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-walnut text-base">Units Sold by Product</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={products} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe3" vertical={false} />
                        <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5ddd3", borderRadius: "10px", fontSize: "12px" }} />
                        <Bar dataKey="units" fill="#6B8E6B" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : <div className="h-full bg-cream/30 rounded-lg animate-pulse" />}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Product Table */}
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-walnut text-base">Product Performance Summary</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-earth/8 bg-muted/30">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Product</th>
                    <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Revenue</th>
                    <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Units</th>
                  </tr>
                </thead>
                <tbody>
                  {!products.length && (
                    <tr><td colSpan={4} className="py-6 px-4 text-sm text-center text-muted-foreground">No sales yet</td></tr>
                  )}
                  {products.map((p) => (
                    <tr key={p.fullName} className="border-b border-earth/5 last:border-0 hover:bg-muted/20">
                      <td className="py-3 px-4 text-sm font-medium text-walnut">{p.fullName}</td>
                      <td className="py-3 px-3 text-sm font-bold text-walnut">₹{p.revenue.toLocaleString()}</td>
                      <td className="py-3 px-3 text-sm text-muted-foreground">{p.units}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Geography Tab */}
        <TabsContent value="geography" className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-4">
            <Card className="border-0 shadow-sm bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-walnut text-base">Orders by City</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={cities} layout="vertical" margin={{ top: 0, right: 20, left: 20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe3" horizontal={false} />
                        <XAxis type="number" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis type="category" dataKey="city" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} width={70} />
                        <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5ddd3", borderRadius: "10px", fontSize: "12px" }} />
                        <Bar dataKey="orders" fill="#D4A574" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : <div className="h-full bg-cream/30 rounded-lg animate-pulse" />}
                </div>
              </CardContent>
            </Card>
 
            <Card className="border-0 shadow-sm bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-walnut text-base">Revenue by City</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-earth/8 bg-muted/30">
                      <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">City</th>
                      <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Orders</th>
                      <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Revenue</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Share</th>
                    </tr>
                  </thead>
                  <tbody>
                  {!cities.length && (
                    <tr><td colSpan={4} className="py-6 px-4 text-sm text-center text-muted-foreground">No sales yet</td></tr>
                  )}
                    {cities.map((c) => {
                      const totalRev = cities.reduce((s, d) => s + d.revenue, 0);
                      const share = Math.round(c.revenue / (totalRev || 1) * 100);
                      return (
                        <tr key={c.city} className="border-b border-earth/5 last:border-0 hover:bg-muted/20">
                          <td className="py-3 px-4 text-sm font-medium text-walnut">{c.city}</td>
                          <td className="py-3 px-3 text-sm text-muted-foreground">{c.orders}</td>
                          <td className="py-3 px-3 text-sm font-bold text-walnut">{rupees(c.revenue)}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-terracotta rounded-full" style={{ width: `${share}%` }} />
                              </div>
                              <span className="text-xs text-muted-foreground w-8">{share}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
