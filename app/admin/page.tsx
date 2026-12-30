"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Package, ShoppingCart, Users, IndianRupee, ChevronRight, Sparkles, Zap, Clock,
  AlertCircle, Plus, Activity, RefreshCw,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { toast } from "sonner";
import { useMounted } from "@/lib/use-mounted";

const statusConfig: Record<string, { color: string; label: string }> = {
  delivered: { color: "bg-sage/15 text-sage border-sage/20", label: "Delivered" },
  processing: { color: "bg-terracotta/15 text-terracotta border-terracotta/20", label: "Processing" },
  shipped: { color: "bg-blue-100 text-blue-700 border-blue-200", label: "Shipped" },
  pending: { color: "bg-gold/20 text-amber-700 border-gold/30", label: "Pending" },
  cancelled: { color: "bg-red-100 text-red-600 border-red-200", label: "Cancelled" },
};

type AnalyticsData = {
  overview: {
    totalOrders: number;
    totalRevenue: number;
    totalCustomers: number;
    totalProducts: number;
    avgOrderValue: number;
    pendingOrders: number;
  };
  ordersByStatus: { status: string; count: number }[];
  recentOrders: {
    id: number;
    orderNumber: string;
    total: number;
    status: string;
    customerName: string;
    createdAt: string;
    firstProduct?: string;
  }[];
  revenueByDay: { day?: string; date?: string; revenue: number; orders: number }[];
  categoryBreakdown: { name: string; value: number; color: string }[];
  lowStockProducts: { id: number; name: string; slug: string; inStock: boolean }[];
};

async function fetchDashboard(): Promise<AnalyticsData | null> {
  try {
    const res = await fetch("/api/admin/analytics?days=30");
    const json = await res.json();
    if (!json.success || !json.data) throw new Error(json.error);
    return json.data;
  } catch {
    toast.error("Failed to load dashboard data");
    return null;
  }
}

export default function AdminDashboard() {
  const mounted = useMounted();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsData | null>(null);

  const show = (fresh: AnalyticsData | null) => {
    if (fresh) setData(fresh);
    setLoading(false);
  };

  useEffect(() => {
    fetchDashboard().then(show);
  }, []);

  const refresh = () => {
    setLoading(true);
    fetchDashboard().then(show);
  };

  const overview = data?.overview;
  const chartData = (data?.revenueByDay || []).map((d) => ({
    day: d.day || (d.date ? new Date(d.date).toLocaleDateString("en", { weekday: "short" }) : ""),
    revenue: d.revenue,
    orders: d.orders,
  }));

  const categoryData = data?.categoryBreakdown ?? [];

  const stats = overview
    ? [
        {
          title: "Total Revenue",
          value: `₹${Math.round(overview.totalRevenue).toLocaleString("en-IN")}`,
          icon: IndianRupee,
          gradient: "from-terracotta/15 to-terracotta/5",
          iconBg: "bg-terracotta/10",
          iconColor: "text-terracotta",
        },
        {
          title: "Total Orders",
          value: String(overview.totalOrders),
          icon: ShoppingCart,
          gradient: "from-sage/15 to-sage/5",
          iconBg: "bg-sage/10",
          iconColor: "text-sage",
        },
        {
          title: "Products",
          value: String(overview.totalProducts),
          icon: Package,
          gradient: "from-gold/15 to-gold/5",
          iconBg: "bg-gold/10",
          iconColor: "text-gold",
        },
        {
          title: "Customers",
          value: String(overview.totalCustomers),
          icon: Users,
          gradient: "from-earth/15 to-earth/5",
          iconBg: "bg-earth/10",
          iconColor: "text-earth",
        },
      ]
    : [];

  const recentOrders = data?.recentOrders || [];
  const lowStock = data?.lowStockProducts || [];
  const pendingCount = overview?.pendingOrders ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-4 w-4 text-terracotta" />
            <span className="text-xs font-semibold text-terracotta uppercase tracking-wider">Overview</span>
          </div>
          <h1 className="text-2xl font-bold text-walnut">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2 rounded-lg h-9" onClick={refresh} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div key={stat.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}>
            <Card className={`border-0 shadow-sm bg-gradient-to-br ${stat.gradient}`}>
              <CardContent className="p-5">
                <div className={`h-10 w-10 rounded-xl ${stat.iconBg} flex items-center justify-center mb-3`}>
                  <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
                </div>
                <p className="text-2xl font-bold text-walnut leading-none mb-1">{loading ? "—" : stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.title}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 border-0 shadow-sm bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-walnut text-base">Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[260px] w-full">
              {mounted && chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C17F59" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#C17F59" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe3" vertical={false} />
                    <XAxis dataKey="day" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="revenue" stroke="#C17F59" strokeWidth={2.5} fill="url(#colorRevenue)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full bg-cream/30 rounded-lg animate-pulse flex items-center justify-center text-sm text-muted-foreground">
                  {loading ? "Loading chart..." : "No revenue data yet"}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-walnut text-base">Products by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[180px] w-full">
              {mounted && categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value}%`, "Share"]} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full bg-cream/30 rounded-lg animate-pulse" />
              )}
            </div>
            <div className="space-y-1.5 mt-2">
              {categoryData.map((cat) => (
                <div key={cat.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="text-xs text-muted-foreground">{cat.name}</span>
                  </div>
                  <span className="text-xs font-semibold text-walnut">{cat.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 border-0 shadow-sm bg-white">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-walnut text-base">Recent Orders</CardTitle>
            <Link href="/admin/orders">
              <Button variant="ghost" size="sm" className="text-xs text-terracotta h-7 gap-1">
                View All <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-earth/8 bg-muted/30">
                    <th className="text-left py-2.5 px-4 text-xs font-semibold text-muted-foreground">Order</th>
                    <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">Customer</th>
                    <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground hidden md:table-cell">Product</th>
                    <th className="text-left py-2.5 px-3 text-xs font-semibold text-muted-foreground">Amount</th>
                    <th className="text-left py-2.5 px-4 text-xs font-semibold text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-earth/5 last:border-0 hover:bg-muted/20">
                      <td className="py-3 px-4">
                        <p className="text-xs font-mono font-semibold text-walnut">{order.orderNumber}</p>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="bg-terracotta/10 text-terracotta text-[10px] font-bold">
                              {(order.customerName || "G").split(" ").map((n) => n[0]).join("").slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-medium text-walnut">{order.customerName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 hidden md:table-cell">
                        <span className="text-xs text-muted-foreground truncate block max-w-[140px]">
                          {order.firstProduct || "—"}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-xs font-bold text-walnut">₹{Math.round(order.total).toLocaleString("en-IN")}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={`${statusConfig[order.status]?.color || ""} text-[10px] border px-2 py-0.5`}>
                          {statusConfig[order.status]?.label || order.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                  {!loading && recentOrders.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-sm text-muted-foreground">No orders yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-terracotta" />
                <CardTitle className="text-walnut text-base">Quick Actions</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/admin/products" className="block">
                <Button className="w-full justify-start gap-2 bg-terracotta hover:bg-terracotta/90 text-white rounded-lg h-9 text-sm">
                  <Plus className="h-3.5 w-3.5" /> Add New Product
                </Button>
              </Link>
              <Link href="/admin/orders" className="block">
                <Button variant="outline" className="w-full justify-start gap-2 rounded-lg h-9 border-earth/20 text-sm">
                  <Clock className="h-3.5 w-3.5 text-amber-500" />
                  Pending Orders
                  <Badge className="ml-auto bg-amber-100 text-amber-700 text-[10px] h-4 px-1.5">{pendingCount}</Badge>
                </Button>
              </Link>
              <Link href="/admin/cms" className="block">
                <Button variant="outline" className="w-full justify-start gap-2 rounded-lg h-9 border-earth/20 text-sm">
                  <Activity className="h-3.5 w-3.5" /> Edit Site Content
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      {lowStock.length > 0 && (
        <Card className="border-0 shadow-sm bg-white border-l-4 border-l-amber-400">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              <CardTitle className="text-walnut text-base">Low Stock Alerts</CardTitle>
              <Badge className="bg-amber-100 text-amber-700 text-[10px]">{lowStock.length} items</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {lowStock.map((product) => (
                <div key={product.id} className="flex items-center gap-3 p-3 bg-amber-50/60 rounded-lg border border-amber-100">
                  <Package className="h-4 w-4 text-amber-600" />
                  <p className="text-xs font-semibold text-walnut truncate">{product.name}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
