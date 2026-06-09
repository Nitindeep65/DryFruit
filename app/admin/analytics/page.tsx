"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  TrendingUp, TrendingDown, IndianRupee, ShoppingCart, Users, Package,
  ArrowUpRight, ArrowDownRight, Download, Calendar, Target, Repeat,
  BarChart2, PieChart as PieIcon, Activity
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, Legend, ComposedChart
} from "recharts";
import { toast } from "sonner";

const monthlyData = [
  { month: "Jan", revenue: 45000, orders: 120, customers: 45, returns: 3 },
  { month: "Feb", revenue: 52000, orders: 145, customers: 52, returns: 5 },
  { month: "Mar", revenue: 48000, orders: 132, customers: 48, returns: 4 },
  { month: "Apr", revenue: 61000, orders: 168, customers: 61, returns: 6 },
  { month: "May", revenue: 58000, orders: 156, customers: 58, returns: 4 },
  { month: "Jun", revenue: 72000, orders: 198, customers: 72, returns: 7 },
  { month: "Jul", revenue: 71000, orders: 195, customers: 68, returns: 5 },
  { month: "Aug", revenue: 58000, orders: 162, customers: 55, returns: 4 },
  { month: "Sep", revenue: 63000, orders: 175, customers: 60, returns: 6 },
  { month: "Oct", revenue: 69000, orders: 192, customers: 65, returns: 5 },
  { month: "Nov", revenue: 75000, orders: 208, customers: 70, returns: 8 },
  { month: "Dec", revenue: 82000, orders: 228, customers: 78, returns: 6 },
];

const productPerformance = [
  { name: "Almonds", revenue: 42500, units: 850, returns: 12 },
  { name: "Walnuts", revenue: 38800, units: 620, returns: 8 },
  { name: "Cashews", revenue: 35200, units: 640, returns: 10 },
  { name: "Dates", revenue: 22500, units: 580, returns: 5 },
  { name: "Pistachios", revenue: 28400, units: 420, returns: 7 },
  { name: "Mixes", revenue: 19800, units: 440, returns: 4 },
];

const categoryRevenue = [
  { name: "Nuts", value: 42, color: "#C17F59" },
  { name: "Dried Fruits", value: 22, color: "#D4A574" },
  { name: "Seeds", value: 12, color: "#6B8E6B" },
  { name: "Mixes", value: 14, color: "#8B7355" },
  { name: "Gift Boxes", value: 10, color: "#E07A5F" },
];

const cityData = [
  { city: "Mumbai", orders: 245, revenue: 182000 },
  { city: "Delhi", orders: 198, revenue: 148000 },
  { city: "Bangalore", orders: 167, revenue: 124000 },
  { city: "Hyderabad", orders: 134, revenue: 98000 },
  { city: "Chennai", orders: 112, revenue: 84000 },
  { city: "Pune", orders: 98, revenue: 72000 },
];

const weeklyHeatmap = [
  { day: "Mon", "6am": 2, "9am": 8, "12pm": 15, "3pm": 12, "6pm": 18, "9pm": 10 },
  { day: "Tue", "6am": 1, "9am": 6, "12pm": 12, "3pm": 10, "6pm": 14, "9pm": 8 },
  { day: "Wed", "6am": 3, "9am": 10, "12pm": 18, "3pm": 15, "6pm": 22, "9pm": 12 },
  { day: "Thu", "6am": 2, "9am": 7, "12pm": 14, "3pm": 11, "6pm": 16, "9pm": 9 },
  { day: "Fri", "6am": 4, "9am": 12, "12pm": 20, "3pm": 18, "6pm": 28, "9pm": 15 },
  { day: "Sat", "6am": 5, "9am": 15, "12pm": 25, "3pm": 22, "6pm": 32, "9pm": 18 },
  { day: "Sun", "6am": 3, "9am": 11, "12pm": 19, "3pm": 16, "6pm": 24, "9pm": 14 },
];

const kpis = [
  { title: "Total Revenue", value: "₹7,54,000", change: "+18.2%", trend: "up", sub: "YTD 2024", icon: IndianRupee, color: "terracotta" },
  { title: "Total Orders", value: "2,079", change: "+12.4%", trend: "up", sub: "YTD 2024", icon: ShoppingCart, color: "sage" },
  { title: "Avg Order Value", value: "₹363", change: "+5.1%", trend: "up", sub: "per order", icon: Target, color: "gold" },
  { title: "Repeat Rate", value: "34%", change: "+3.2%", trend: "up", sub: "returning customers", icon: Repeat, color: "earth" },
  { title: "New Customers", value: "732", change: "-1.8%", trend: "down", sub: "YTD 2024", icon: Users, color: "blue-500" },
  { title: "Return Rate", value: "2.8%", change: "-0.4%", trend: "up", sub: "lower is better", icon: Package, color: "red-500" },
];

export default function AnalyticsPage() {
  const [mounted, setMounted] = useState(false);
  const [dateRange, setDateRange] = useState("30d");
  const [analytics, setAnalytics] = useState<{
    overview?: { totalRevenue: number; totalOrders: number; totalCustomers: number; avgOrderValue: number };
    topProducts?: { name: string; totalSold: number; revenue: number }[];
    revenueByDay?: { day?: string; revenue: number; orders: number }[];
    categoryBreakdown?: { name: string; value: number; color: string }[];
    cityData?: { city: string; orders: number; revenue: number }[];
    monthlyData?: { month: string; revenue: number; orders: number; customers: number; returns: number }[];
  } | null>(null);

  const daysMap: Record<string, number> = { "7d": 7, "30d": 30, "3m": 90, "12m": 365 };

  const loadAnalytics = async () => {
    try {
      const res = await fetch(`/api/admin/analytics?days=${daysMap[dateRange] || 30}`);
      const data = await res.json();
      if (data.success) setAnalytics(data.data);
    } catch {
      toast.error("Failed to load analytics");
    }
  };

  useEffect(() => {
    setMounted(true);
    loadAnalytics();
  }, [dateRange]);

  const totalRevenue = analytics?.overview?.totalRevenue ?? monthlyData.reduce((s, d) => s + d.revenue, 0);
  const totalOrders = analytics?.overview?.totalOrders ?? monthlyData.reduce((s, d) => s + d.orders, 0);
  const dynamicProductPerformance = analytics?.topProducts?.length
    ? analytics.topProducts.map((p) => ({
        name: p.name.length > 12 ? p.name.slice(0, 12) + "…" : p.name,
        revenue: p.revenue,
        units: p.totalSold,
        returns: 0,
      }))
    : productPerformance;
  const dynamicCategoryRevenue = analytics?.categoryBreakdown?.length
    ? analytics.categoryBreakdown
    : categoryRevenue;

  const dynamicMonthlyData = analytics?.monthlyData?.length ? analytics.monthlyData : monthlyData;
  const dynamicCityData = analytics?.cityData?.length ? analytics.cityData : cityData;

  // Find best month dynamically
  const bestMonthObj = [...dynamicMonthlyData].sort((a, b) => b.revenue - a.revenue)[0];
  const bestMonthName = bestMonthObj ? bestMonthObj.month : "—";
  const bestMonthRevenue = bestMonthObj ? `₹${Math.round(bestMonthObj.revenue).toLocaleString("en-IN")}` : "₹0";

  // Dynamic KPIs
  const kpis = [
    { title: "Total Revenue", value: analytics?.overview ? `₹${Math.round(analytics.overview.totalRevenue).toLocaleString("en-IN")}` : `₹${Math.round(totalRevenue).toLocaleString("en-IN")}`, change: "+18.2%", trend: "up", sub: "YTD", icon: IndianRupee, color: "terracotta" },
    { title: "Total Orders", value: analytics?.overview ? String(analytics.overview.totalOrders) : String(totalOrders), change: "+12.4%", trend: "up", sub: "YTD", icon: ShoppingCart, color: "sage" },
    { title: "Avg Order Value", value: analytics?.overview ? `₹${Math.round(analytics.overview.avgOrderValue)}` : `₹${Math.round(totalRevenue / (totalOrders || 1))}`, change: "+5.1%", trend: "up", sub: "per order", icon: Target, color: "gold" },
    { title: "Repeat Rate", value: "34%", change: "+3.2%", trend: "up", sub: "returning customers", icon: Repeat, color: "earth" },
    { title: "New Customers", value: analytics?.overview ? String(analytics.overview.totalCustomers) : "732", change: "-1.8%", trend: "down", sub: "YTD", icon: Users, color: "blue-500" },
    { title: "Return Rate", value: "2.8%", change: "-0.4%", trend: "up", sub: "lower is better", icon: Package, color: "red-500" },
  ];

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
          <Button variant="outline" size="sm" className="gap-1.5 h-9 border-earth/20 text-sm" onClick={() => toast.success("Report exported")}>
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi, i) => (
          <motion.div key={kpi.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <Card className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <kpi.icon className={`h-4 w-4 text-${kpi.color}`} />
                  <span className={`text-[10px] font-semibold flex items-center gap-0.5 ${kpi.trend === "up" ? "text-sage" : "text-red-500"}`}>
                    {kpi.trend === "up" ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                    {kpi.change}
                  </span>
                </div>
                <p className="text-lg font-bold text-walnut leading-none">{kpi.value}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{kpi.title}</p>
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
                    <p className="text-xs text-muted-foreground">Monthly performance overview</p>
                  </div>
                  <Badge className="bg-sage/15 text-sage border-sage/20 border text-xs">+18.2% YoY</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={dynamicMonthlyData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#C17F59" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#C17F59" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe3" vertical={false} />
                        <XAxis dataKey="month" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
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
                <CardTitle className="text-walnut text-base">Revenue by Category</CardTitle>
                <p className="text-xs text-muted-foreground">Share of total revenue</p>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={dynamicCategoryRevenue} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                          {dynamicCategoryRevenue.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                        <Tooltip formatter={(v) => [`${v}%`, "Share"]} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : <div className="h-full bg-cream/30 rounded-lg animate-pulse" />}
                </div>
                <div className="space-y-1.5 mt-2">
                  {dynamicCategoryRevenue.map(c => (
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
              { label: "Best Month", value: bestMonthName, sub: `${bestMonthRevenue} revenue` },
              { label: "Best Day", value: "Saturday", sub: "Highest order volume" },
              { label: "Avg Monthly Revenue", value: `₹${Math.round(totalRevenue / 12).toLocaleString()}`, sub: "across 12 months" },
              { label: "Avg Monthly Orders", value: Math.round(totalOrders / 12).toString(), sub: "orders per month" },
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
                      <BarChart data={dynamicProductPerformance} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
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
                      <BarChart data={dynamicProductPerformance} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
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
                    <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Returns</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Return Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {dynamicProductPerformance.map((p, i) => (
                    <tr key={p.name} className="border-b border-earth/5 last:border-0 hover:bg-muted/20">
                      <td className="py-3 px-4 text-sm font-medium text-walnut">{p.name}</td>
                      <td className="py-3 px-3 text-sm font-bold text-walnut">₹{p.revenue.toLocaleString()}</td>
                      <td className="py-3 px-3 text-sm text-muted-foreground">{p.units}</td>
                      <td className="py-3 px-3 text-sm text-muted-foreground">{p.returns}</td>
                      <td className="py-3 px-4">
                        <Badge className={`text-xs ${(p.returns / p.units * 100) < 2 ? "bg-sage/15 text-sage" : "bg-amber-100 text-amber-700"}`}>
                          {(p.returns / p.units * 100).toFixed(1)}%
                        </Badge>
                      </td>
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
                      <BarChart data={dynamicCityData} layout="vertical" margin={{ top: 0, right: 20, left: 20, bottom: 0 }}>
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
                    {dynamicCityData.map((c) => {
                      const totalRev = dynamicCityData.reduce((s, d) => s + d.revenue, 0);
                      const share = Math.round(c.revenue / (totalRev || 1) * 100);
                      return (
                        <tr key={c.city} className="border-b border-earth/5 last:border-0 hover:bg-muted/20">
                          <td className="py-3 px-4 text-sm font-medium text-walnut">{c.city}</td>
                          <td className="py-3 px-3 text-sm text-muted-foreground">{c.orders}</td>
                          <td className="py-3 px-3 text-sm font-bold text-walnut">₹{(c.revenue / 1000).toFixed(0)}K</td>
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
