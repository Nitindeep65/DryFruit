"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  TrendingUp, 
  TrendingDown, 
  Package, 
  ShoppingCart, 
  Users, 
  IndianRupee,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Download,
  ChevronRight,
  Sparkles,
  Zap,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Star,
  Activity,
  Target,
  RefreshCw
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip,
  ResponsiveContainer,
  PieChart, 
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from "recharts";
import { products } from "@/lib/data";

const categoryData = [
  { name: "Nuts", value: 35, color: "#C17F59" },
  { name: "Dried Fruits", value: 25, color: "#D4A574" },
  { name: "Seeds", value: 15, color: "#6B8E6B" },
  { name: "Mixes", value: 15, color: "#8B7355" },
  { name: "Gifts", value: 10, color: "#E07A5F" },
];

const recentOrders = [
  { id: "ORD-001", customer: "Rahul Sharma", product: "Premium Almonds 500g", amount: 449, status: "delivered", date: "Today, 2:30 PM" },
  { id: "ORD-002", customer: "Priya Patel", product: "Kashmiri Walnuts 1kg", amount: 1099, status: "processing", date: "Today, 1:15 PM" },
  { id: "ORD-003", customer: "Amit Kumar", product: "Trail Mix 250g", amount: 299, status: "shipped", date: "Today, 11:00 AM" },
  { id: "ORD-004", customer: "Sneha Gupta", product: "Gift Box Premium", amount: 1499, status: "pending", date: "Yesterday" },
  { id: "ORD-005", customer: "Vikram Singh", product: "Cashews Premium 500g", amount: 549, status: "delivered", date: "Yesterday" },
];

const weeklyData = [
  { day: "Mon", revenue: 12400, orders: 34 },
  { day: "Tue", revenue: 9800, orders: 28 },
  { day: "Wed", revenue: 15600, orders: 42 },
  { day: "Thu", revenue: 11200, orders: 31 },
  { day: "Fri", revenue: 18900, orders: 52 },
  { day: "Sat", revenue: 22100, orders: 61 },
  { day: "Sun", revenue: 16800, orders: 47 },
];

const monthlyData = [
  { day: "Jul", revenue: 71000, orders: 198 },
  { day: "Aug", revenue: 58000, orders: 162 },
  { day: "Sep", revenue: 63000, orders: 175 },
  { day: "Oct", revenue: 69000, orders: 192 },
  { day: "Nov", revenue: 75000, orders: 208 },
  { day: "Dec", revenue: 82000, orders: 228 },
];

const activityFeed = [
  { icon: ShoppingCart, color: "text-terracotta bg-terracotta/10", text: "New order #ORD-006 from Neha Reddy", time: "2 min ago" },
  { icon: Users, color: "text-sage bg-sage/10", text: "New customer registered: Arjun Mehta", time: "15 min ago" },
  { icon: Package, color: "text-gold bg-gold/10", text: "Almonds 500g stock low (8 units left)", time: "1 hr ago" },
  { icon: CheckCircle2, color: "text-green-600 bg-green-50", text: "Order #ORD-003 marked as delivered", time: "2 hr ago" },
  { icon: Star, color: "text-amber-500 bg-amber-50", text: "New 5-star review on Kashmiri Walnuts", time: "3 hr ago" },
];

const lowStockProducts = products
  .filter(p => p.variants.some(v => v.inStock))
  .slice(0, 4)
  .map((p, i) => ({ ...p, stock: [8, 12, 5, 18][i] }));

const stats = [
  { 
    title: "Total Revenue", 
    value: "₹3,28,000", 
    change: "+12.5%", 
    trend: "up",
    sub: "vs last month",
    icon: IndianRupee,
    gradient: "from-terracotta/15 to-terracotta/5",
    iconBg: "bg-terracotta/10",
    iconColor: "text-terracotta"
  },
  { 
    title: "Total Orders", 
    value: "919", 
    change: "+8.2%", 
    trend: "up",
    sub: "vs last month",
    icon: ShoppingCart,
    gradient: "from-sage/15 to-sage/5",
    iconBg: "bg-sage/10",
    iconColor: "text-sage"
  },
  { 
    title: "Products Sold", 
    value: "2,456", 
    change: "+15.3%", 
    trend: "up",
    sub: "units this month",
    icon: Package,
    gradient: "from-gold/15 to-gold/5",
    iconBg: "bg-gold/10",
    iconColor: "text-gold"
  },
  { 
    title: "New Customers", 
    value: "156", 
    change: "-2.4%", 
    trend: "down",
    sub: "vs last month",
    icon: Users,
    gradient: "from-earth/15 to-earth/5",
    iconBg: "bg-earth/10",
    iconColor: "text-earth"
  },
];

const statusConfig: Record<string, { color: string; label: string }> = {
  delivered: { color: "bg-sage/15 text-sage border-sage/20", label: "Delivered" },
  processing: { color: "bg-terracotta/15 text-terracotta border-terracotta/20", label: "Processing" },
  shipped: { color: "bg-blue-100 text-blue-700 border-blue-200", label: "Shipped" },
  pending: { color: "bg-gold/20 text-amber-700 border-gold/30", label: "Pending" },
};

export default function AdminDashboard() {
  const [mounted, setMounted] = useState(false);
  const [chartView, setChartView] = useState<"weekly" | "monthly">("weekly");

  useEffect(() => {
    setMounted(true);
  }, []);

  const chartData = chartView === "weekly" ? weeklyData : monthlyData;
  const chartKey = "day";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-4 w-4 text-terracotta" />
            <span className="text-xs font-semibold text-terracotta uppercase tracking-wider">Overview</span>
          </div>
          <h1 className="text-2xl font-bold text-walnut">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Wednesday, 20 May 2026 · Welcome back, Admin</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2 rounded-lg border-earth/20 text-sm h-9">
            <Calendar className="h-3.5 w-3.5" />
            Last 30 Days
          </Button>
          <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 rounded-lg gap-2 h-9 text-sm">
            <Download className="h-3.5 w-3.5" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08, duration: 0.35 }}
          >
            <Card className={`border-0 shadow-sm bg-gradient-to-br ${stat.gradient} hover:shadow-md transition-shadow`}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className={`h-10 w-10 rounded-xl ${stat.iconBg} flex items-center justify-center`}>
                    <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
                  </div>
                  <span className={`text-xs font-semibold flex items-center gap-0.5 ${stat.trend === "up" ? "text-sage" : "text-red-500"}`}>
                    {stat.trend === "up" ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                    {stat.change}
                  </span>
                </div>
                <p className="text-2xl font-bold text-walnut leading-none mb-1">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.title}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2 border-0 shadow-sm bg-white">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-walnut text-base">Revenue Overview</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">Revenue and orders trend</p>
            </div>
            <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
              <button
                onClick={() => setChartView("weekly")}
                className={`text-xs px-3 py-1 rounded-md font-medium transition-all ${chartView === "weekly" ? "bg-white shadow-sm text-walnut" : "text-muted-foreground hover:text-walnut"}`}
              >
                Week
              </button>
              <button
                onClick={() => setChartView("monthly")}
                className={`text-xs px-3 py-1 rounded-md font-medium transition-all ${chartView === "monthly" ? "bg-white shadow-sm text-walnut" : "text-muted-foreground hover:text-walnut"}`}
              >
                Month
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[260px] w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C17F59" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#C17F59" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe3" vertical={false} />
                    <XAxis dataKey={chartKey} stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "#fff", 
                        border: "1px solid #e5ddd3",
                        borderRadius: "10px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                        fontSize: "12px"
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="revenue"
                      stroke="#C17F59" 
                      strokeWidth={2.5}
                      fillOpacity={1} 
                      fill="url(#colorRevenue)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full bg-cream/30 rounded-lg animate-pulse" />
              )}
            </div>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card className="border-0 shadow-sm bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-walnut text-base">Sales by Category</CardTitle>
            <p className="text-xs text-muted-foreground">Product distribution</p>
          </CardHeader>
          <CardContent>
            <div className="h-[180px] w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value}%`, "Share"]} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full bg-cream/30 rounded-lg animate-pulse" />
              )}
            </div>
            <div className="space-y-1.5 mt-2">
              {categoryData.map((cat) => (
                <div key={cat.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                    <span className="text-xs text-muted-foreground">{cat.name}</span>
                  </div>
                  <span className="text-xs font-semibold text-walnut">{cat.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Recent Orders */}
        <Card className="lg:col-span-2 border-0 shadow-sm bg-white">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-walnut text-base">Recent Orders</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">Latest customer orders</p>
            </div>
            <Link href="/admin/orders">
              <Button variant="ghost" size="sm" className="text-xs text-terracotta hover:text-terracotta hover:bg-terracotta/5 h-7 gap-1">
                View All
                <ChevronRight className="h-3.5 w-3.5" />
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
                    <tr key={order.id} className="border-b border-earth/5 last:border-0 hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4">
                        <div>
                          <p className="text-xs font-mono font-semibold text-walnut">{order.id}</p>
                          <p className="text-[10px] text-muted-foreground">{order.date}</p>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="bg-terracotta/10 text-terracotta text-[10px] font-bold">
                              {order.customer.split(" ").map(n => n[0]).join("")}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-medium text-walnut">{order.customer.split(" ")[0]}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 hidden md:table-cell">
                        <span className="text-xs text-muted-foreground truncate max-w-[120px] block">{order.product}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-xs font-bold text-walnut">₹{order.amount}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={`${statusConfig[order.status]?.color} text-[10px] font-semibold border px-2 py-0.5`}>
                          {statusConfig[order.status]?.label}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Quick Actions + Activity */}
        <div className="space-y-4">
          {/* Quick Actions */}
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-terracotta" />
                <CardTitle className="text-walnut text-base">Quick Actions</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/admin/products" className="block">
                <Button className="w-full justify-start gap-2 bg-terracotta hover:bg-terracotta/90 text-white rounded-lg h-9 text-sm shadow-sm">
                  <Plus className="h-3.5 w-3.5" />
                  Add New Product
                </Button>
              </Link>
              <Link href="/admin/orders" className="block">
                <Button variant="outline" className="w-full justify-start gap-2 rounded-lg h-9 border-earth/20 hover:border-terracotta/40 hover:bg-terracotta/5 text-sm transition-all">
                  <Clock className="h-3.5 w-3.5 text-amber-500" />
                  Pending Orders
                  <Badge className="ml-auto bg-amber-100 text-amber-700 hover:bg-amber-100 text-[10px] h-4 px-1.5">12</Badge>
                </Button>
              </Link>
              <Link href="/admin/customers" className="block">
                <Button variant="outline" className="w-full justify-start gap-2 rounded-lg h-9 border-earth/20 hover:border-terracotta/40 hover:bg-terracotta/5 text-sm transition-all">
                  <Users className="h-3.5 w-3.5 text-sage" />
                  Manage Customers
                </Button>
              </Link>
              <Link href="/admin/analytics" className="block">
                <Button variant="outline" className="w-full justify-start gap-2 rounded-lg h-9 border-earth/20 hover:border-terracotta/40 hover:bg-terracotta/5 text-sm transition-all">
                  <TrendingUp className="h-3.5 w-3.5 text-gold" />
                  View Analytics
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Activity Feed */}
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-earth" />
                <CardTitle className="text-walnut text-base">Activity</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {activityFeed.map((item, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className={`h-7 w-7 rounded-lg ${item.color} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    <item.icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-walnut leading-snug">{item.text}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{item.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Low Stock Alert */}
      <Card className="border-0 shadow-sm bg-white border-l-4 border-l-amber-400">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              <CardTitle className="text-walnut text-base">Low Stock Alerts</CardTitle>
              <Badge className="bg-amber-100 text-amber-700 text-[10px] h-4 px-1.5">4 items</Badge>
            </div>
            <Link href="/admin/products">
              <Button variant="ghost" size="sm" className="text-xs text-terracotta hover:text-terracotta h-7">
                Manage Inventory
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {lowStockProducts.map((product) => (
              <div key={product.id} className="flex items-center gap-3 p-3 bg-amber-50/60 rounded-lg border border-amber-100">
                <div className="h-9 w-9 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <Package className="h-4 w-4 text-amber-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-walnut truncate">{product.name.split(" ").slice(0, 2).join(" ")}</p>
                  <p className="text-[10px] text-amber-600 font-medium">{product.stock} units left</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
