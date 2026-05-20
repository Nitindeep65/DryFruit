"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Users, Search, Mail, Phone, ShoppingBag, Calendar, Star,
  MapPin, TrendingUp, Download, Filter, UserPlus, MoreHorizontal,
  ArrowUpRight, Crown, Activity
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
import { toast } from "sonner";

const mockCustomers = [
  { id: "CUST-001", name: "Rahul Sharma", email: "rahul.sharma@email.com", phone: "+91 98765 43210",
    address: "123 Main Street, Mumbai, Maharashtra 400001", city: "Mumbai",
    totalOrders: 12, totalSpent: 15480, joinedDate: "2023-08-15", lastOrder: "2024-01-15", status: "vip" },
  { id: "CUST-002", name: "Priya Patel", email: "priya.patel@email.com", phone: "+91 98765 43211",
    address: "456 Park Avenue, Delhi, NCR 110001", city: "Delhi",
    totalOrders: 8, totalSpent: 12450, joinedDate: "2023-09-20", lastOrder: "2024-01-15", status: "active" },
  { id: "CUST-003", name: "Amit Kumar", email: "amit.kumar@email.com", phone: "+91 98765 43212",
    address: "789 Lake Road, Bangalore, Karnataka 560001", city: "Bangalore",
    totalOrders: 5, totalSpent: 6750, joinedDate: "2023-11-10", lastOrder: "2024-01-14", status: "active" },
  { id: "CUST-004", name: "Sneha Gupta", email: "sneha.gupta@email.com", phone: "+91 98765 43213",
    address: "321 Garden Lane, Pune, Maharashtra 411001", city: "Pune",
    totalOrders: 15, totalSpent: 21800, joinedDate: "2023-06-05", lastOrder: "2024-01-14", status: "vip" },
  { id: "CUST-005", name: "Vikram Singh", email: "vikram.singh@email.com", phone: "+91 98765 43214",
    address: "654 Hill View, Jaipur, Rajasthan 302001", city: "Jaipur",
    totalOrders: 3, totalSpent: 4200, joinedDate: "2023-12-25", lastOrder: "2024-01-13", status: "active" },
  { id: "CUST-006", name: "Neha Reddy", email: "neha.reddy@email.com", phone: "+91 98765 43215",
    address: "987 Tech Park, Hyderabad, Telangana 500001", city: "Hyderabad",
    totalOrders: 1, totalSpent: 399, joinedDate: "2024-01-10", lastOrder: "2024-01-13", status: "new" },
  { id: "CUST-007", name: "Arjun Mehta", email: "arjun.mehta@email.com", phone: "+91 98765 43216",
    address: "12 MG Road, Chennai, Tamil Nadu 600001", city: "Chennai",
    totalOrders: 7, totalSpent: 9800, joinedDate: "2023-10-01", lastOrder: "2024-01-16", status: "active" },
  { id: "CUST-008", name: "Kavya Nair", email: "kavya.nair@email.com", phone: "+91 98765 43217",
    address: "45 Marine Drive, Kochi, Kerala 682001", city: "Kochi",
    totalOrders: 20, totalSpent: 28500, joinedDate: "2023-04-12", lastOrder: "2024-01-16", status: "vip" },
];

const statusConfig = {
  vip: { label: "VIP", color: "bg-gold/20 text-amber-700 border-gold/30", icon: Crown },
  active: { label: "Active", color: "bg-sage/15 text-sage border-sage/20", icon: Activity },
  new: { label: "New", color: "bg-blue-100 text-blue-700 border-blue-200", icon: UserPlus },
  inactive: { label: "Inactive", color: "bg-muted text-muted-foreground border-earth/20", icon: Users },
};

export default function CustomersPage() {
  const [customers] = useState(mockCustomers);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("spent");

  const filteredCustomers = customers
    .filter((c) => {
      const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone.includes(searchQuery) || c.city.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === "spent") return b.totalSpent - a.totalSpent;
      if (sortBy === "orders") return b.totalOrders - a.totalOrders;
      if (sortBy === "recent") return new Date(b.lastOrder).getTime() - new Date(a.lastOrder).getTime();
      return a.name.localeCompare(b.name);
    });

  const stats = {
    total: customers.length,
    vip: customers.filter(c => c.status === "vip").length,
    active: customers.filter(c => c.status === "active").length,
    newCustomers: customers.filter(c => c.status === "new").length,
    totalRevenue: customers.reduce((sum, c) => sum + c.totalSpent, 0),
    avgOrderValue: Math.round(customers.reduce((sum, c) => sum + c.totalSpent, 0) / customers.reduce((sum, c) => sum + c.totalOrders, 0)),
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-walnut">Customers</h1>
          <p className="text-sm text-muted-foreground">Manage your customer base · {customers.length} total</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 h-9 border-earth/20 text-sm" onClick={() => toast.success("Customer list exported")}>
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Total", value: stats.total, color: "text-walnut" },
          { label: "VIP", value: stats.vip, color: "text-amber-600" },
          { label: "Active", value: stats.active, color: "text-sage" },
          { label: "New", value: stats.newCustomers, color: "text-blue-600" },
          { label: "Total Revenue", value: `₹${(stats.totalRevenue / 1000).toFixed(0)}K`, color: "text-white", dark: true },
          { label: "Avg Order", value: `₹${stats.avgOrderValue}`, color: "text-terracotta" },
        ].map(s => (
          <Card key={s.label} className={`border-0 shadow-sm ${s.dark ? "bg-walnut" : "bg-white"}`}>
            <CardContent className="p-3">
              <p className={`text-xs ${s.dark ? "text-cream/60" : "text-muted-foreground"}`}>{s.label}</p>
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
              <Input placeholder="Search by name, email, phone, city..." value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 h-9 text-sm" />
            </div>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? "all")}>
              <SelectTrigger className="w-[150px] h-9 text-sm">
                <Filter className="h-3.5 w-3.5 mr-1.5" /><SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Customers</SelectItem>
                <SelectItem value="vip">VIP</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="new">New</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v ?? "spent")}>
              <SelectTrigger className="w-[150px] h-9 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="spent">Highest Spend</SelectItem>
                <SelectItem value="orders">Most Orders</SelectItem>
                <SelectItem value="recent">Most Recent</SelectItem>
                <SelectItem value="name">Name A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Customers Table */}
      <Card className="border-0 shadow-sm bg-white">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-earth/8 bg-muted/30">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Customer</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground hidden md:table-cell">Contact</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Orders</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Total Spent</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground hidden lg:table-cell">Last Order</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-muted-foreground">Status</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer, index) => {
                  const cfg = statusConfig[customer.status as keyof typeof statusConfig];
                  const StatusIcon = cfg.icon;
                  return (
                    <motion.tr key={customer.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.04 }}
                      className="border-b border-earth/5 last:border-0 hover:bg-muted/20 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`h-9 w-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${customer.status === "vip" ? "bg-gradient-to-br from-gold to-amber-600" : "bg-gradient-to-br from-earth to-walnut"}`}>
                            {customer.name.split(" ").map(n => n[0]).join("")}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-walnut">{customer.name}</p>
                            <p className="text-xs text-muted-foreground">{customer.id} · {customer.city}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 hidden md:table-cell">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Mail className="h-3 w-3" />{customer.email}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Phone className="h-3 w-3" />{customer.phone}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <ShoppingBag className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="text-sm font-semibold text-walnut">{customer.totalOrders}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="text-sm font-bold text-walnut">₹{customer.totalSpent.toLocaleString()}</span>
                      </td>
                      <td className="py-3.5 px-3 hidden lg:table-cell">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" />{customer.lastOrder}
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <Badge className={`${cfg.color} border text-xs gap-1 font-medium`}>
                          <StatusIcon className="h-3 w-3" />{cfg.label}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        <Dialog>
                          <DialogTrigger className="text-xs font-medium text-walnut hover:text-terracotta transition-colors px-2 py-1 rounded hover:bg-muted">
                            View Profile
                          </DialogTrigger>
                          <DialogContent className="max-w-lg">
                            <DialogHeader>
                              <DialogTitle className="text-walnut">Customer Profile</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 pt-2">
                              {/* Profile Header */}
                              <div className="flex items-center gap-4 p-4 bg-gradient-to-br from-walnut to-earth text-white rounded-xl">
                                <div className={`h-14 w-14 rounded-full flex items-center justify-center text-white text-lg font-bold flex-shrink-0 ${customer.status === "vip" ? "bg-gold" : "bg-white/20"}`}>
                                  {customer.name.split(" ").map(n => n[0]).join("")}
                                </div>
                                <div>
                                  <p className="text-lg font-bold">{customer.name}</p>
                                  <Badge className={`${cfg.color} border text-xs mt-1`}>
                                    <StatusIcon className="h-3 w-3 mr-1" />{cfg.label}
                                  </Badge>
                                </div>
                              </div>

                              {/* Contact */}
                              <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 bg-muted/30 rounded-lg">
                                  <p className="text-xs text-muted-foreground mb-1">Email</p>
                                  <p className="text-sm font-medium text-walnut break-all">{customer.email}</p>
                                </div>
                                <div className="p-3 bg-muted/30 rounded-lg">
                                  <p className="text-xs text-muted-foreground mb-1">Phone</p>
                                  <p className="text-sm font-medium text-walnut">{customer.phone}</p>
                                </div>
                              </div>

                              <div className="p-3 bg-muted/30 rounded-lg">
                                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />Address</p>
                                <p className="text-sm text-walnut">{customer.address}</p>
                              </div>

                              {/* Stats */}
                              <div className="grid grid-cols-3 gap-3">
                                <div className="p-3 bg-walnut text-white rounded-xl text-center">
                                  <p className="text-xl font-bold">{customer.totalOrders}</p>
                                  <p className="text-xs text-cream/70">Orders</p>
                                </div>
                                <div className="p-3 bg-terracotta text-white rounded-xl text-center">
                                  <p className="text-xl font-bold">₹{(customer.totalSpent / 1000).toFixed(1)}K</p>
                                  <p className="text-xs text-white/70">Spent</p>
                                </div>
                                <div className="p-3 bg-sage text-white rounded-xl text-center">
                                  <p className="text-xl font-bold">₹{Math.round(customer.totalSpent / customer.totalOrders)}</p>
                                  <p className="text-xs text-white/70">Avg Order</p>
                                </div>
                              </div>

                              <div className="flex gap-2">
                                <Button size="sm" className="flex-1 bg-terracotta hover:bg-terracotta/90 h-9 text-sm gap-1.5">
                                  <Mail className="h-3.5 w-3.5" /> Send Email
                                </Button>
                                <Button size="sm" variant="outline" className="flex-1 h-9 text-sm gap-1.5 border-earth/20">
                                  <ShoppingBag className="h-3.5 w-3.5" /> View Orders
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredCustomers.length === 0 && (
            <div className="text-center py-16">
              <Users className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
              <p className="text-sm font-medium text-muted-foreground">No customers found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
