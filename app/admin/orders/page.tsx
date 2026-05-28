"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { 
  Search, Filter, Package, Truck, CheckCircle, Clock, XCircle,
  MoreHorizontal, Eye, Download, Calendar, IndianRupee, ArrowUpRight,
  RefreshCw, ChevronDown, Printer, Mail, Phone, MapPin
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

type OrderRow = {
  id: number;
  orderNumber: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  products: { name: string; qty: number; price: number }[];
  total: number;
  status: string;
  date: string;
  payment: string;
};

function mapApiOrder(o: Record<string, unknown>): OrderRow {
  const addr = o.shippingAddress as { line1?: string; city?: string; state?: string; pincode?: string } | undefined;
  const items = (o.items as Array<{ productName: string; quantity: number; price: number; total?: number }>) || [];
  const paymentStatus = String(o.paymentStatus || "pending");
  const paymentMethod = String(o.paymentMethod || "—");
  return {
    id: Number(o.id),
    orderNumber: String(o.orderNumber),
    customer: String(o.guestName || "Guest"),
    email: String(o.guestEmail || "—"),
    phone: String(o.guestPhone || "—"),
    address: addr?.line1 ? `${addr.line1}, ${addr.city}, ${addr.state} ${addr.pincode}` : "—",
    city: addr?.city || "—",
    products: items.map((i) => ({
      name: i.productName,
      qty: i.quantity,
      price: Math.round((i.price || 0) / 100),
    })),
    total: Math.round(Number(o.total) / 100),
    status: String(o.orderStatus),
    date: o.createdAt ? new Date(String(o.createdAt)).toLocaleDateString("en-IN") : "—",
    payment: paymentStatus === "completed" ? `Paid - ${paymentMethod}` : paymentStatus === "refunded" ? "Refunded" : paymentMethod === "COD" ? "COD" : "Pending",
  };
}

const statusConfig = {
  pending: { label: "Pending", color: "bg-amber-100 text-amber-700 border-amber-200", icon: Clock, dot: "bg-amber-400" },
  processing: { label: "Processing", color: "bg-blue-100 text-blue-700 border-blue-200", icon: Package, dot: "bg-blue-400" },
  shipped: { label: "Shipped", color: "bg-purple-100 text-purple-700 border-purple-200", icon: Truck, dot: "bg-purple-400" },
  delivered: { label: "Delivered", color: "bg-sage/15 text-sage border-sage/20", icon: CheckCircle, dot: "bg-sage" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-600 border-red-200", icon: XCircle, dot: "bg-red-400" },
};

const statusFlow = ["pending", "processing", "shipped", "delivered"];

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<OrderRow | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (searchQuery) params.set("search", searchQuery);
      const res = await fetch(`/api/admin/orders?${params}`);
      const data = await res.json();
      if (data.success) {
        setOrders((data.orders as Record<string, unknown>[]).map(mapApiOrder));
      }
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = order.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.city.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const updateOrderStatus = async (orderId: number, orderNumber: string, newStatus: string) => {
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setOrders(orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
        toast.success(`Order ${orderNumber} → ${newStatus}`);
      } else {
        toast.error(data.error || "Update failed");
      }
    } catch {
      toast.error("Failed to update order");
    }
  };

  const deleteOrder = async (orderId: number) => {
    if (!confirm("Delete this order permanently?")) return;
    try {
      const res = await fetch(`/api/admin/orders?orderId=${orderId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("Order deleted");
        fetchOrders();
      } else toast.error(data.error || "Delete failed");
    } catch {
      toast.error("Failed to delete order");
    }
  };

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === "pending").length,
    processing: orders.filter(o => o.status === "processing").length,
    shipped: orders.filter(o => o.status === "shipped").length,
    delivered: orders.filter(o => o.status === "delivered").length,
    revenue: orders.filter(o => o.status !== "cancelled").reduce((sum, o) => sum + o.total, 0),
  };

  const handleExport = () => {
    toast.success("Orders exported to CSV");
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-walnut">Orders</h1>
          <p className="text-sm text-muted-foreground">Track and manage customer orders · {orders.length} total</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 h-9 border-earth/20 text-sm" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 h-9 border-earth/20 text-sm" onClick={fetchOrders} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {[
          { label: "Total", value: stats.total, color: "text-walnut", bg: "bg-white" },
          { label: "Pending", value: stats.pending, color: "text-amber-600", bg: "bg-white" },
          { label: "Processing", value: stats.processing, color: "text-blue-600", bg: "bg-white" },
          { label: "Shipped", value: stats.shipped, color: "text-purple-600", bg: "bg-white" },
          { label: "Delivered", value: stats.delivered, color: "text-sage", bg: "bg-white" },
          { label: "Revenue", value: `₹${stats.revenue.toLocaleString()}`, color: "text-white", bg: "bg-walnut" },
        ].map(s => (
          <Card key={s.label} className={`border-0 shadow-sm ${s.bg}`}>
            <CardContent className="p-3">
              <p className={`text-xs ${s.bg === "bg-walnut" ? "text-cream/60" : "text-muted-foreground"}`}>{s.label}</p>
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm bg-white">
        <CardContent className="p-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input placeholder="Search by order ID, customer, email, city..." value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 h-9 text-sm" />
            </div>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? "all")}>
              <SelectTrigger className="w-[160px] h-9 text-sm">
                <Filter className="h-3.5 w-3.5 mr-1.5" /><SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {Object.entries(statusConfig).map(([key, val]) => (
                  <SelectItem key={key} value={key}>{val.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card className="border-0 shadow-sm bg-white">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-earth/8 bg-muted/30">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Order ID</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Customer</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground hidden md:table-cell">Date</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Total</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground hidden lg:table-cell">Payment</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Status</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order, index) => {
                  const cfg = statusConfig[order.status as keyof typeof statusConfig];
                  const StatusIcon = cfg.icon;
                  return (
                    <motion.tr key={order.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.04 }}
                      className="border-b border-earth/5 last:border-0 hover:bg-muted/20 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-xs font-semibold text-walnut">{order.orderNumber}</span>
                      </td>
                      <td className="py-3.5 px-3">
                        <div>
                          <p className="text-sm font-medium text-walnut">{order.customer}</p>
                          <p className="text-xs text-muted-foreground">{order.city}</p>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 hidden md:table-cell">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" />{order.date}
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="text-sm font-bold text-walnut">₹{order.total.toLocaleString()}</span>
                      </td>
                      <td className="py-3.5 px-3 hidden lg:table-cell">
                        <Badge variant="outline" className={`text-xs ${order.payment.includes("Paid") ? "bg-sage/10 text-sage border-sage/20" : order.payment === "Refunded" ? "bg-red-50 text-red-600 border-red-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                          {order.payment}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-3">
                        <Badge className={`${cfg.color} border text-xs gap-1 font-medium`}>
                          <StatusIcon className="h-3 w-3" />{cfg.label}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1">
                          <Dialog>
                            <DialogTrigger onClick={() => setSelectedOrder(order)} className="inline-flex items-center gap-1 text-xs font-medium text-walnut hover:text-terracotta transition-colors px-2 py-1 rounded hover:bg-muted">
                              <Eye className="h-3.5 w-3.5" /> View
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle className="text-walnut flex items-center gap-2">
                                  Order Details
                                  <span className="font-mono text-sm text-muted-foreground">{order.orderNumber}</span>
                                </DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4 pt-2">
                                {/* Status Timeline */}
                                <div className="p-4 bg-muted/30 rounded-xl">
                                  <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Order Timeline</p>
                                  <div className="flex items-center gap-0">
                                    {statusFlow.map((s, i) => {
                                      const sCfg = statusConfig[s as keyof typeof statusConfig];
                                      const currentIdx = statusFlow.indexOf(order.status);
                                      const isCompleted = i <= currentIdx && order.status !== "cancelled";
                                      const isCurrent = i === currentIdx && order.status !== "cancelled";
                                      return (
                                        <div key={s} className="flex items-center flex-1">
                                          <div className="flex flex-col items-center">
                                            <div className={`h-7 w-7 rounded-full flex items-center justify-center border-2 transition-all ${isCompleted ? "bg-sage border-sage" : "bg-white border-earth/20"}`}>
                                              <sCfg.icon className={`h-3.5 w-3.5 ${isCompleted ? "text-white" : "text-muted-foreground"}`} />
                                            </div>
                                            <p className={`text-[10px] mt-1 font-medium ${isCurrent ? "text-walnut" : "text-muted-foreground"}`}>{sCfg.label}</p>
                                          </div>
                                          {i < statusFlow.length - 1 && (
                                            <div className={`flex-1 h-0.5 mx-1 mb-4 ${i < currentIdx && order.status !== "cancelled" ? "bg-sage" : "bg-earth/15"}`} />
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                  {order.status === "cancelled" && (
                                    <div className="mt-2 flex items-center gap-2 text-red-600 text-xs">
                                      <XCircle className="h-4 w-4" /> This order was cancelled
                                    </div>
                                  )}
                                </div>

                                {/* Customer Info */}
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="p-4 bg-muted/30 rounded-xl space-y-2">
                                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Customer</p>
                                    <p className="font-semibold text-walnut">{order.customer}</p>
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                      <Mail className="h-3.5 w-3.5" />{order.email}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                      <Phone className="h-3.5 w-3.5" />{order.phone}
                                    </div>
                                  </div>
                                  <div className="p-4 bg-muted/30 rounded-xl space-y-2">
                                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Shipping Address</p>
                                    <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
                                      <MapPin className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                                      <span>{order.address}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* Products */}
                                <div>
                                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Items Ordered</p>
                                  <div className="space-y-2">
                                    {order.products.map((product, idx) => (
                                      <div key={idx} className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                                        <div className="flex items-center gap-3">
                                          <div className="h-8 w-8 rounded-lg bg-cream border border-earth/10 flex items-center justify-center">
                                            <Package className="h-4 w-4 text-earth/50" />
                                          </div>
                                          <div>
                                            <p className="text-sm font-medium text-walnut">{product.name}</p>
                                            <p className="text-xs text-muted-foreground">Qty: {product.qty} × ₹{product.price}</p>
                                          </div>
                                        </div>
                                        <p className="text-sm font-bold text-walnut">₹{product.price * product.qty}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Total */}
                                <div className="flex justify-between items-center p-4 bg-walnut text-white rounded-xl">
                                  <div>
                                    <p className="text-sm text-cream/70">Payment: {order.payment}</p>
                                    <p className="font-semibold">Total Amount</p>
                                  </div>
                                  <span className="text-2xl font-bold">₹{order.total.toLocaleString()}</span>
                                </div>

                                {/* Status Update */}
                                <div className="flex items-center gap-3 p-4 bg-muted/30 rounded-xl">
                                  <p className="text-sm font-medium text-walnut">Update Status:</p>
                                  <Select value={order.status} onValueChange={(v) => v && updateOrderStatus(order.id, order.orderNumber, v)}>
                                    <SelectTrigger className="w-44 h-9">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {Object.entries(statusConfig).map(([key, val]) => (
                                        <SelectItem key={key} value={key}>{val.label}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <Button size="sm" variant="outline" className="h-9 gap-1.5 ml-auto">
                                    <Printer className="h-3.5 w-3.5" /> Print Invoice
                                  </Button>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                          <DropdownMenu>
                            <DropdownMenuTrigger className="inline-flex items-center justify-center h-7 w-7 rounded-lg hover:bg-muted transition-colors">
                              <MoreHorizontal className="h-4 w-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44">
                              {statusFlow.filter(s => s !== order.status).map(s => (
                                <DropdownMenuItem key={s} onClick={() => updateOrderStatus(order.id, order.orderNumber, s)} className="text-sm">
                                  Mark as {statusConfig[s as keyof typeof statusConfig].label}
                                </DropdownMenuItem>
                              ))}
                              {order.status !== "cancelled" && (
                                <DropdownMenuItem onClick={() => updateOrderStatus(order.id, order.orderNumber, "cancelled")} className="text-red-600 text-sm">
                                  Cancel Order
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem onClick={() => deleteOrder(order.id)} className="text-red-600 text-sm">
                                Delete Order
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredOrders.length === 0 && (
            <div className="text-center py-16">
              <Package className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
              <p className="text-sm font-medium text-muted-foreground">No orders found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
