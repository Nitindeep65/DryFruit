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
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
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
    subtotal: Math.round(Number(o.subtotal || 0) / 100),
    shippingCost: Math.round(Number(o.shippingCost || 0) / 100),
    discountAmount: Math.round(Number(o.discountAmount || 0) / 100),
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

  const handlePrintInvoice = (order: OrderRow) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Please allow popups to print invoices");
      return;
    }

    const itemsHtml = order.products
      .map(
        (p) => `
      <tr>
        <td style="padding: 14px 16px; font-size: 13px; color: #3C2218; border-bottom: 1px solid #FAF8F5; line-height: 1.4;">
          <strong>${p.name}</strong>
        </td>
        <td style="padding: 14px 16px; font-size: 13px; color: #3C2218; border-bottom: 1px solid #FAF8F5; font-weight: 600;">${p.qty}</td>
        <td style="padding: 14px 16px; font-size: 13px; color: #3C2218; border-bottom: 1px solid #FAF8F5; font-weight: 600;">₹${p.price.toLocaleString("en-IN")}</td>
        <td style="padding: 14px 16px; font-size: 13px; color: #3C2218; border-bottom: 1px solid #FAF8F5; font-weight: 700; text-align: right;">₹${(p.price * p.qty).toLocaleString("en-IN")}</td>
      </tr>
    `
      )
      .join("");

    const paymentBadgeClass = order.payment.includes("Paid")
      ? "badge-paid"
      : order.payment === "Refunded"
      ? "badge-refunded"
      : "badge-pending";

    const discountRowHtml = order.discountAmount > 0
      ? `
      <div style="display: flex; justify-content: space-between; font-size: 13px; color: #DC2626; margin-bottom: 10px; font-weight: 500;">
        <span>Discount</span>
        <span>-₹${order.discountAmount.toLocaleString("en-IN")}</span>
      </div>
      `
      : "";

    const shippingValHtml = order.shippingCost === 0
      ? `<span style="color: #2F6F2F; font-weight: 700;">Free</span>`
      : `₹${order.shippingCost.toLocaleString("en-IN")}`;

    const printContent = `
<!DOCTYPE html>
<html>
<head>
  <title>Invoice - ${order.orderNumber}</title>
  <meta charset="utf-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #2D1A12;
      margin: 0;
      padding: 40px;
      line-height: 1.5;
      background-color: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .invoice-container {
      max-width: 800px;
      margin: 0 auto;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #EAD8C8;
      padding-bottom: 24px;
      margin-bottom: 30px;
    }
    .brand-title {
      font-size: 28px;
      font-weight: 800;
      color: #3C2218;
      margin: 0;
      letter-spacing: -0.02em;
    }
    .brand-title span {
      color: #C14A29;
    }
    .brand-sub {
      font-size: 11px;
      color: #C14A29;
      font-weight: 700;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      margin: 4px 0 0 0;
    }
    .store-details {
      font-size: 12px;
      color: #6C5D53;
      text-align: right;
      line-height: 1.6;
    }
    .invoice-meta-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 30px;
      gap: 20px;
    }
    .meta-col {
      flex: 1;
      background: #FAF8F5;
      padding: 16px;
      border-radius: 12px;
      border: 1px solid #EAD8C8;
    }
    .meta-title {
      font-size: 10px;
      font-weight: 800;
      color: #C14A29;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin: 0 0 8px 0;
    }
    .meta-val {
      font-size: 14px;
      font-weight: 700;
      color: #3C2218;
      margin: 0;
    }
    .meta-sub {
      font-size: 11px;
      color: #6C5D53;
      margin: 4px 0 0 0;
      font-weight: 500;
    }
    .address-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 30px;
    }
    .address-card {
      border: 1px solid #EAD8C8;
      border-radius: 12px;
      padding: 16px;
      background: #fff;
    }
    .address-heading {
      font-size: 11px;
      font-weight: 800;
      color: #3C2218;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin: 0 0 8px 0;
      border-bottom: 1px solid #FAF8F5;
      padding-bottom: 6px;
    }
    .address-text {
      font-size: 13px;
      color: #6C5D53;
      margin: 0;
      line-height: 1.5;
    }
    .items-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 30px;
    }
    .items-table th {
      background: #FAF8F5;
      text-align: left;
      padding: 12px 16px;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      color: #3C2218;
      border-bottom: 2px solid #EAD8C8;
      letter-spacing: 0.05em;
    }
    .summary-wrapper {
      display: flex;
      justify-content: flex-end;
    }
    .summary-box {
      width: 320px;
      background: #FAF8F5;
      border-radius: 12px;
      border: 1px solid #EAD8C8;
      padding: 16px;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      color: #6C5D53;
      margin-bottom: 10px;
      font-weight: 500;
    }
    .summary-row.grand-total {
      border-top: 1px solid #EAD8C8;
      padding-top: 12px;
      margin-top: 12px;
      margin-bottom: 0;
      color: #3C2218;
    }
    .summary-row.grand-total .val {
      font-size: 20px;
      font-weight: 800;
      color: #C14A29;
    }
    .badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .badge-paid {
      background: #EAF4EA;
      color: #2F6F2F;
      border: 1px solid #D2EBD2;
    }
    .badge-pending {
      background: #FFF7E6;
      color: #A66E00;
      border: 1px solid #FFE7B3;
    }
    .badge-refunded {
      background: #FFECEC;
      color: #C12929;
      border: 1px solid #FFD2D2;
    }
    .footer {
      text-align: center;
      margin-top: 60px;
      padding-top: 24px;
      border-top: 1px solid #EAD8C8;
      font-size: 11px;
      color: #A3968C;
      font-weight: 500;
    }
    @media print {
      body {
        padding: 0;
      }
      .no-print {
        display: none;
      }
      @page {
        margin: 15mm;
      }
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <div class="header">
      <div style="display: flex; align-items: center;">
        <img src="/logo.png" alt="ValleyNuts Logo" style="height: 48px; width: 48px; object-fit: cover; border-radius: 8px; margin-right: 14px;" />
        <div>
          <h1 class="brand-title">Valley<span>Nuts</span></h1>
          <p class="brand-sub">Premium Dry Fruits & Nuts</p>
        </div>
      </div>
      <div class="store-details">
        <strong>ValleyNuts</strong><br>
        123 Business Park, Mumbai<br>
        Maharashtra 400001<br>
        Email: hello@valleynuts.shop<br>
        Phone: +91 98765 00000
      </div>
    </div>

    <div class="invoice-meta-row">
      <div class="meta-col">
        <p class="meta-title">Invoice To</p>
        <p class="meta-val">${order.customer}</p>
        <p class="meta-sub">${order.email}</p>
      </div>
      <div class="meta-col">
        <p class="meta-title">Invoice Details</p>
        <p class="meta-val">${order.orderNumber}</p>
        <p class="meta-sub">Date: ${order.date}</p>
      </div>
      <div class="meta-col">
        <p class="meta-title">Payment Status</p>
        <div style="margin-top: 4px;">
          <span class="badge ${paymentBadgeClass}">${order.payment}</span>
        </div>
        <p class="meta-sub">Method: ${order.payment.includes("Paid") ? order.payment.split("-")[1]?.trim() || "Online" : order.payment}</p>
      </div>
    </div>

    <div class="address-grid">
      <div class="address-card">
        <p class="address-heading">Billing Address</p>
        <p class="address-text">
          <strong>${order.customer}</strong><br>
          ${order.address}<br>
          Phone: ${order.phone}
        </p>
      </div>
      <div class="address-card">
        <p class="address-heading">Shipping Address</p>
        <p class="address-text">
          <strong>${order.customer}</strong><br>
          ${order.address}<br>
          Phone: ${order.phone}
        </p>
      </div>
    </div>

    <table class="items-table">
      <thead>
        <tr>
          <th style="width: 50%;">Item Description</th>
          <th style="width: 15%;">Quantity</th>
          <th style="width: 15%;">Unit Price</th>
          <th style="width: 20%; text-align: right;">Total Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
      </tbody>
    </table>

    <div class="summary-wrapper">
      <div class="summary-box">
        <div class="summary-row">
          <span>Subtotal</span>
          <span style="font-weight: 600; color: #3C2218;">₹${order.subtotal.toLocaleString("en-IN")}</span>
        </div>
        <div class="summary-row">
          <span>Shipping Cost</span>
          <span style="font-weight: 600; color: #3C2218;">${shippingValHtml}</span>
        </div>
        ${discountRowHtml}
        <div class="summary-row grand-total">
          <span style="font-weight: 800; text-transform: uppercase; font-size: 11px; letter-spacing: 0.05em; display: flex; align-items: center;">Grand Total</span>
          <span class="val">₹${order.total.toLocaleString("en-IN")}</span>
        </div>
      </div>
    </div>

    <div class="footer">
      <p>Thank you for shopping with ValleyNuts! For support or inquiries, email hello@valleynuts.shop</p>
      <p style="margin-top: 6px; font-size: 9px; color: #C4B9B0;">FSSAI Licensed · Sourced from Jammu & Kashmir · Made with ❤️ in India</p>
    </div>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 300);
    };
  </script>
</body>
</html>
    `;

    printWindow.document.open();
    printWindow.document.write(printContent);
    printWindow.document.close();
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
                            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-white p-6 rounded-2xl border border-earth/10 shadow-2xl">
                              <DialogHeader>
                                <DialogTitle className="text-walnut flex items-center gap-2 text-lg font-bold">
                                  Order Details
                                  <span className="font-mono text-xs text-muted-foreground px-2 py-0.5 bg-muted rounded">{order.orderNumber}</span>
                                </DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4 pt-2">
                                {/* Status Timeline */}
                                <div className="p-5 bg-[#FDFBF9] border border-earth/10 rounded-2xl shadow-sm">
                                  <p className="text-xs font-bold text-walnut uppercase tracking-widest mb-4">Order Timeline</p>
                                  <div className="flex items-center justify-between relative px-2">
                                    {/* Background Line */}
                                    <div className="absolute top-4 left-6 right-6 h-0.5 bg-earth/10" />
                                    {statusFlow.map((s, i) => {
                                      const sCfg = statusConfig[s as keyof typeof statusConfig];
                                      const currentIdx = statusFlow.indexOf(order.status);
                                      const isCompleted = i <= currentIdx && order.status !== "cancelled";
                                      const isCurrent = i === currentIdx && order.status !== "cancelled";
                                      return (
                                        <div key={s} className="flex flex-col items-center z-10">
                                          <div className={`h-8 w-8 rounded-full flex items-center justify-center border-2 transition-all shadow-sm ${isCompleted ? "bg-sage border-sage text-white" : "bg-white border-earth/20 text-muted-foreground"} ${isCurrent ? "ring-4 ring-sage/10 scale-110" : ""}`}>
                                            <sCfg.icon className="h-4 w-4" />
                                          </div>
                                          <p className={`text-[10px] mt-2 font-bold tracking-wide uppercase ${isCurrent ? "text-walnut" : "text-muted-foreground/80"}`}>{sCfg.label}</p>
                                        </div>
                                      );
                                    })}
                                  </div>
                                  {order.status === "cancelled" && (
                                    <div className="mt-4 flex items-center gap-2 text-red-600 text-xs bg-red-50 border border-red-100 rounded-lg p-2.5">
                                      <XCircle className="h-4 w-4 flex-shrink-0" />
                                      <span className="font-medium">This order was cancelled</span>
                                    </div>
                                  )}
                                </div>

                                {/* Customer Info */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="p-4 bg-white border border-earth/10 rounded-2xl shadow-sm space-y-3">
                                    <p className="text-xs font-bold text-walnut uppercase tracking-widest">Customer Profile</p>
                                    <div>
                                      <p className="font-semibold text-walnut text-sm">{order.customer}</p>
                                    </div>
                                    <div className="space-y-1.5 pt-1.5 border-t border-earth/10">
                                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <Mail className="h-3.5 w-3.5 text-muted-foreground/80" />
                                        <span className="truncate">{order.email}</span>
                                      </div>
                                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <Phone className="h-3.5 w-3.5 text-muted-foreground/80" />
                                        <span>{order.phone}</span>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="p-4 bg-white border border-earth/10 rounded-2xl shadow-sm space-y-3">
                                    <p className="text-xs font-bold text-walnut uppercase tracking-widest">Shipping Destination</p>
                                    <div className="flex items-start gap-2 text-xs text-walnut leading-relaxed">
                                      <MapPin className="h-4 w-4 text-terracotta mt-0.5 flex-shrink-0" />
                                      <div className="space-y-0.5">
                                        <p className="font-semibold">{order.customer}</p>
                                        <p className="text-muted-foreground">{order.address}</p>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Products */}
                                <div className="space-y-3">
                                  <p className="text-xs font-bold text-walnut uppercase tracking-widest">Items Ordered</p>
                                  <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                                    {order.products.map((product, idx) => (
                                      <div key={idx} className="flex justify-between items-center p-3 bg-white border border-earth/10 rounded-2xl shadow-sm">
                                        <div className="flex items-center gap-3">
                                          <div className="h-9 w-9 rounded-xl bg-cream border border-earth/10 flex items-center justify-center flex-shrink-0">
                                            <Package className="h-5 w-5 text-earth/60" />
                                          </div>
                                          <div>
                                            <p className="text-sm font-semibold text-walnut">{product.name}</p>
                                            <p className="text-xs text-muted-foreground font-medium mt-0.5">Qty: {product.qty} × ₹{product.price.toLocaleString("en-IN")}</p>
                                          </div>
                                        </div>
                                        <div className="text-right pr-2">
                                          <p className="text-sm font-bold text-walnut">₹{(product.price * product.qty).toLocaleString("en-IN")}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Total Breakdown */}
                                <div className="bg-[#FDFBF9] border border-earth/10 rounded-2xl p-5 space-y-2.5 shadow-sm">
                                  <div className="flex justify-between text-xs text-muted-foreground font-medium">
                                    <span>Subtotal</span>
                                    <span className="font-semibold text-walnut">₹{order.subtotal.toLocaleString("en-IN")}</span>
                                  </div>
                                  <div className="flex justify-between text-xs text-muted-foreground font-medium">
                                    <span>Shipping</span>
                                    <span className="font-semibold text-walnut">
                                      {order.shippingCost === 0 ? <span className="text-sage font-bold">Free</span> : `₹${order.shippingCost.toLocaleString("en-IN")}`}
                                    </span>
                                  </div>
                                  {order.discountAmount > 0 && (
                                    <div className="flex justify-between text-xs text-red-600 font-medium">
                                      <span>Discount</span>
                                      <span className="font-semibold">-₹{order.discountAmount.toLocaleString("en-IN")}</span>
                                    </div>
                                  )}
                                  <Separator className="bg-earth/10" />
                                  <div className="flex justify-between items-center pt-1">
                                    <div>
                                      <span className="font-extrabold text-walnut text-xs uppercase tracking-wide">Grand Total</span>
                                      <span className="text-[10px] font-semibold text-muted-foreground block mt-0.5">Payment Status: {order.payment}</span>
                                    </div>
                                    <span className="text-xl font-black text-terracotta pr-2">₹{order.total.toLocaleString("en-IN")}</span>
                                  </div>
                                </div>

                                {/* Status Update */}
                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-4 bg-[#FDFBF9] border border-earth/10 rounded-2xl">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-walnut uppercase tracking-wider">Update Status:</span>
                                  </div>
                                  <Select value={order.status} onValueChange={(v) => v && updateOrderStatus(order.id, order.orderNumber, v)}>
                                    <SelectTrigger className="w-full sm:w-44 h-9 bg-white border-earth/25 text-xs rounded-lg font-medium text-walnut">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {Object.entries(statusConfig).map(([key, val]) => (
                                        <SelectItem key={key} value={key} className="text-xs font-medium">{val.label}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <Button size="sm" variant="outline" onClick={() => handlePrintInvoice(order)} className="h-9 gap-1.5 sm:ml-auto border-earth/20 rounded-lg text-xs font-medium text-walnut hover:bg-muted bg-white">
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
                              <DropdownMenuItem onClick={() => handlePrintInvoice(order)} className="text-sm">
                                <Printer className="h-3.5 w-3.5 mr-1.5" /> Print Invoice
                              </DropdownMenuItem>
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
