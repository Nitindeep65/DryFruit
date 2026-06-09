"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Settings, Package, HelpCircle, LogOut, Edit3, Check,
  X, Phone, Mail, ChevronRight, Shield, Truck, RotateCcw,
  MessageCircle, FileText, Star, Lock, Bell, CreditCard,
  MapPin, ChevronDown, ExternalLink, CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

// ─── Types ────────────────────────────────────────────────────────────────────

interface OrderItem {
  id: number;
  productName: string;
  productSlug: string;
  quantity: number;
  price: number;
  total: number;
  variantDetails?: { weight: number; weightUnit: string; grade?: string } | null;
}

interface Order {
  id: number;
  orderNumber: string;
  date: string;
  orderStatus: string;
  paymentStatus: string;
  total: number;
  subtotal: number;
  shippingCost: number;
  paymentMethod: string | null;
  shippingAddress: { line1: string; line2?: string; city: string; state: string; pincode: string; country: string };
  items: OrderItem[];
}

const statusColor: Record<string, string> = {
  delivered:    "bg-sage/15 text-sage border-sage/20",
  processing:   "bg-amber-50 text-amber-600 border-amber-200",
  shipped:      "bg-blue-50 text-blue-600 border-blue-200",
  pending:      "bg-yellow-50 text-yellow-600 border-yellow-200",
  cancelled:    "bg-red-50 text-red-500 border-red-200",
  refunded:     "bg-purple-50 text-purple-500 border-purple-200",
};

const statusLabel: Record<string, string> = {
  delivered:  "Delivered",
  processing: "Processing",
  shipped:    "In Transit",
  pending:    "Pending",
  cancelled:  "Cancelled",
  refunded:   "Refunded",
};

const helpTopics = [
  { icon: Truck,         label: "Shipping & Delivery",  desc: "Track orders, delivery timelines, shipping zones" },
  { icon: RotateCcw,     label: "Returns & Refunds",     desc: "Return policy, how to initiate a return" },
  { icon: CreditCard,    label: "Payments",              desc: "Payment methods, failed transactions, invoices" },
  { icon: Package,       label: "My Orders",             desc: "Order issues, missing items, wrong product" },
  { icon: MessageCircle, label: "Contact Us",            desc: "Chat, email, or call our support team" },
  { icon: FileText,      label: "FAQs",                  desc: "Commonly asked questions about ValleyNuts" },
];

type Tab = "profile" | "orders" | "settings" | "help";

const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "profile",  label: "Profile",  icon: User },
  { id: "orders",   label: "Orders",   icon: Package },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "help",     label: "Help",     icon: HelpCircle },
];

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, logout, updateUserProfile } = useAuth();

  const tabParam = searchParams.get("tab") as Tab | null;
  const [activeTab, setActiveTab] = useState<Tab>(
    tabParam && tabs.some(t => t.id === tabParam) ? tabParam : "profile"
  );
  const [editMode, setEditMode]   = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [email, setEmail]         = useState("");
  const [saving, setSaving]       = useState(false);
  const [savedMsg, setSavedMsg]   = useState(false);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  // ── Orders state ──────────────────────────────────────────────────────────
  const [orders, setOrders]           = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError]   = useState("");
  const [refreshing, setRefreshing]     = useState(false);
  const [lastRefresh, setLastRefresh]   = useState<Date | null>(null);
  const [newOrdersCount, setNewOrdersCount] = useState(0);

  const isGoogleUser = user?.providerData?.[0]?.providerId === "google.com";
  const isPhoneUser  = user?.providerData?.[0]?.providerId === "phone";

  // Manual refresh function
  const refreshOrders = async () => {
    if (!user?.email) return;
    setRefreshing(true);
    try {
      const response = await fetch(`/api/orders/user?email=${encodeURIComponent(user.email)}`);
      const data = await response.json();
      if (data.success) {
        const previousCount = orders.length;
        setOrders(data.orders);
        setOrdersError("");
        setLastRefresh(new Date());
        
        // Check for new orders
        if (data.orders.length > previousCount) {
          setNewOrdersCount(data.orders.length - previousCount);
          setTimeout(() => setNewOrdersCount(0), 5000); // Clear notification after 5 seconds
        }
      } else {
        setOrdersError(data.error || "Failed to load orders");
      }
    } catch {
      setOrdersError("Network error — please try again");
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!loading && !user) router.replace("/");
  }, [user, loading, router]);

  // Auto-refresh orders when coming from checkout success
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('from') === 'checkout' && user?.email) {
      // Small delay to ensure payment verification has completed
      setTimeout(() => {
        refreshOrders();
      }, 2000);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      const parts = (user.displayName ?? "").split(" ");
      setFirstName(parts[0] ?? "");
      setLastName(parts.slice(1).join(" ") ?? "");
      setEmail(user.email ?? "");
    }
  }, [user]);

  // Fetch real orders whenever the user is known and the orders tab is active
  useEffect(() => {
    if (!user?.email || activeTab !== "orders") return;
    
    const fetchOrders = () => {
      if (!user.email) return;
      console.log('[Account Page] Fetching orders for user email:', user.email);
      setOrdersLoading(true);
      setOrdersError("");
      fetch(`/api/orders/user?email=${encodeURIComponent(user.email)}`)
        .then((r) => r.json())
        .then((data) => {
          console.log('[Account Page] Received response:', data);
          if (data.success) {
            const previousCount = orders.length;
            setOrders(data.orders);
            setLastRefresh(new Date());
            
            // Check for new orders (only if we had orders before)
            if (previousCount > 0 && data.orders.length > previousCount) {
              setNewOrdersCount(data.orders.length - previousCount);
              setTimeout(() => setNewOrdersCount(0), 5000);
            }
          } else {
            setOrdersError(data.error || "Failed to load orders");
          }
        })
        .catch((err) => {
          console.error('[Account Page] Fetch error:', err);
          setOrdersError("Network error — please try again");
        })
        .finally(() => setOrdersLoading(false));
    };

    fetchOrders();

    // Set up polling for real-time updates every 10 seconds when on orders tab
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, [user, activeTab]);

  const handleSave = async () => {
    setSaving(true);
    await updateUserProfile({ firstName, lastName, email });
    setSaving(false);
    setEditMode(false);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  if (loading || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-2 border-terracotta/30 border-t-terracotta animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream/30">
      {/* Hero banner */}
      <div className="bg-walnut text-white">
        <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl border-2 border-white/20 overflow-hidden flex items-center justify-center bg-white/10 shrink-0">
              {isGoogleUser && user.photoURL ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.photoURL} alt="avatar" loading="lazy" className="h-full w-full object-cover" />
              ) : (
                <span className="text-2xl sm:text-3xl font-bold text-white">
                  {(user.displayName?.[0] ?? user.phoneNumber?.[3] ?? "U").toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">
                {user.displayName ?? (isPhoneUser ? "Phone User" : "My Account")}
              </h1>
              <p className="text-white/60 text-sm mt-0.5">
                {user.email ?? user.phoneNumber ?? ""}
              </p>
              {isPhoneUser && !user.displayName && (
                <button onClick={() => { setActiveTab("profile"); setEditMode(true); }}
                  className="text-xs text-terracotta/80 hover:text-terracotta mt-1 underline underline-offset-2 transition-colors">
                  + Add your name
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div className="bg-white border-b border-earth/10 sticky top-16 sm:top-20 z-30">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex gap-1 overflow-x-auto scrollbar-none">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-all ${
                    active
                      ? "border-terracotta text-terracotta"
                      : "border-transparent text-muted-foreground hover:text-walnut"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tab content */}
      <div className="container mx-auto px-4 sm:px-6 py-8 max-w-3xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            {/* Profile tab */}
            {activeTab === "profile" && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-earth/10 overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-earth/8">
                    <h2 className="font-bold text-walnut">Personal Information</h2>
                    {!editMode ? (
                      <button onClick={() => setEditMode(true)}
                        className="flex items-center gap-1.5 text-sm text-terracotta hover:text-terracotta/80 font-medium transition-colors">
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                    ) : (
                      <button onClick={() => setEditMode(false)}
                        className="text-muted-foreground hover:text-walnut transition-colors">
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="px-5 py-5 space-y-4">
                    {savedMsg && (
                      <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-2 bg-sage/10 border border-sage/20 rounded-xl px-3 py-2">
                        <Check className="h-4 w-4 text-sage" />
                        <p className="text-sm text-sage font-medium">Profile saved successfully!</p>
                      </motion.div>
                    )}

                    {editMode ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">First Name</label>
                            <Input value={firstName} onChange={e => setFirstName(e.target.value)}
                              placeholder="First name" className="h-10" />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Last Name</label>
                            <Input value={lastName} onChange={e => setLastName(e.target.value)}
                              placeholder="Last name" className="h-10" />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email Address</label>
                          <Input value={email} onChange={e => setEmail(e.target.value)}
                            placeholder="you@example.com" type="email" className="h-10" />
                        </div>
                        <div className="flex gap-2 pt-1">
                          <Button onClick={handleSave} disabled={saving}
                            className="bg-terracotta hover:bg-terracotta/90 h-10 rounded-xl gap-2 px-6">
                            <Check className="h-4 w-4" /> {saving ? "Saving…" : "Save Changes"}
                          </Button>
                          <Button variant="outline" onClick={() => setEditMode(false)} className="h-10 rounded-xl px-6">
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <InfoRow icon={User} label="Name"
                          value={user.displayName ?? <span className="text-muted-foreground italic">Not set</span>} />
                        <Separator />
                        <InfoRow icon={Mail} label="Email"
                          value={user.email ?? <span className="text-muted-foreground italic">Not set</span>} />
                        <Separator />
                        <InfoRow icon={Phone} label="Phone"
                          value={user.phoneNumber ?? <span className="text-muted-foreground italic">Not set</span>} />
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-earth/10 px-5 py-4 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    {isGoogleUser ? (
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      </svg>
                    ) : (
                      <Phone className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-walnut">
                      Signed in with {isGoogleUser ? "Google" : "Phone OTP"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isGoogleUser ? "Your account is linked to Google" : "Verified via SMS"}
                    </p>
                  </div>
                </div>

                <button onClick={() => { logout(); router.replace("/"); }}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-earth/15 text-sm text-muted-foreground hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            )}

            {/* Orders tab */}
            {activeTab === "orders" && (
              <div className="space-y-3">
                {/* New orders notification */}
                <AnimatePresence>
                  {newOrdersCount > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      className="bg-sage/10 border border-sage/25 rounded-xl px-4 py-3 flex items-center gap-3"
                    >
                      <div className="h-8 w-8 rounded-full bg-sage/15 flex items-center justify-center">
                        <CheckCircle2 className="h-4 w-4 text-sage" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-sage">
                          {newOrdersCount} new order{newOrdersCount !== 1 ? "s" : ""} found!
                        </p>
                        <p className="text-xs text-sage/70">Your recent orders are now visible</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Header with refresh button */}
                <div className="flex items-center justify-between">
                  <div>
                    {!ordersLoading && !ordersError && orders.length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        {orders.length} order{orders.length !== 1 ? "s" : ""} found
                      </p>
                    )}
                    {lastRefresh && (
                      <p className="text-[10px] text-muted-foreground/60">
                        Last updated: {lastRefresh.toLocaleTimeString()}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={refreshOrders}
                    disabled={refreshing}
                    className="h-8 px-3 text-xs gap-1.5"
                  >
                    <RotateCcw className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`} />
                    {refreshing ? "Refreshing..." : "Refresh"}
                  </Button>
                </div>

                {ordersLoading && (
                  <div className="flex flex-col items-center justify-center py-16 gap-3">
                    <div className="h-8 w-8 rounded-full border-2 border-terracotta/30 border-t-terracotta animate-spin" />
                    <p className="text-sm text-muted-foreground">Loading your orders…</p>
                  </div>
                )}

                {!ordersLoading && ordersError && (
                  <div className="bg-red-50 border border-red-200 rounded-2xl px-5 py-4 text-sm text-red-600 flex items-center justify-between">
                    <span>{ordersError}</span>
                    <Button variant="outline" size="sm" onClick={refreshOrders} className="h-8 px-3 text-xs">
                      Retry
                    </Button>
                  </div>
                )}

                {!ordersLoading && !ordersError && orders.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
                    <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center">
                      <Package className="h-8 w-8 text-muted-foreground/40" />
                    </div>
                    <p className="font-semibold text-walnut">No orders yet</p>
                    <p className="text-sm text-muted-foreground max-w-xs">
                      Your orders will appear here once you place one. Orders may take a few moments to appear after payment.
                    </p>
                    <div className="flex gap-2 mt-2">
                      <Button variant="outline" onClick={refreshOrders} className="h-10 rounded-xl gap-2">
                        <RotateCcw className="h-4 w-4" /> Check Again
                      </Button>
                      <Link href="/shop">
                        <Button className="bg-terracotta hover:bg-terracotta/90 h-10 rounded-xl gap-2">
                          Start Shopping <ChevronRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}

                {!ordersLoading && !ordersError && orders.length > 0 && (
                  <>
                    {orders.map(order => (
                      <div key={order.id} className="bg-white rounded-2xl border border-earth/10 overflow-hidden">
                        <button
                          onClick={() => setExpandedOrder(expandedOrder === order.orderNumber ? null : order.orderNumber)}
                          className="w-full flex items-center justify-between px-5 py-4 hover:bg-muted/30 transition-colors"
                        >
                          <div className="text-left">
                            <p className="text-sm font-bold text-walnut">{order.orderNumber}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(order.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            {order.paymentStatus === 'pending' && (
                              <Badge className="text-xs border px-2 py-0.5 font-medium bg-yellow-50 text-yellow-700 border-yellow-200">
                                Payment Pending
                              </Badge>
                            )}
                            <Badge className={`text-xs border px-2 py-0.5 font-medium ${statusColor[order.orderStatus] ?? "bg-muted text-muted-foreground border-muted"}`}>
                              {statusLabel[order.orderStatus] ?? order.orderStatus}
                            </Badge>
                            <span className="text-sm font-bold text-walnut">₹{order.total.toLocaleString()}</span>
                            <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${expandedOrder === order.orderNumber ? "rotate-180" : ""}`} />
                          </div>
                        </button>

                        <AnimatePresence>
                          {expandedOrder === order.orderNumber && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="px-5 pb-4 border-t border-earth/8">
                                <div className="space-y-2 pt-3">
                                  {order.items.map((item) => (
                                    <div key={item.id} className="flex items-center gap-3">
                                      <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                                        <Package className="h-3.5 w-3.5 text-muted-foreground" />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-walnut truncate">{item.productName}</p>
                                        <p className="text-[10px] text-muted-foreground">
                                          {item.variantDetails ? `${item.variantDetails.weight}${item.variantDetails.weightUnit}` : ""} × {item.quantity}
                                        </p>
                                      </div>
                                      <p className="text-xs font-bold text-walnut shrink-0">₹{item.total.toLocaleString()}</p>
                                    </div>
                                  ))}
                                </div>

                                {/* Order summary */}
                                <div className="mt-3 pt-3 border-t border-earth/8 space-y-1 text-xs text-muted-foreground">
                                  <div className="flex justify-between">
                                    <span>Subtotal</span><span className="text-walnut font-medium">₹{order.subtotal.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Shipping</span>
                                    <span className={order.shippingCost === 0 ? "text-sage font-medium" : "text-walnut font-medium"}>
                                      {order.shippingCost === 0 ? "FREE" : `₹${order.shippingCost}`}
                                    </span>
                                  </div>
                                  {order.paymentMethod && (
                                    <div className="flex justify-between">
                                      <span>Payment</span><span className="text-walnut font-medium capitalize">{order.paymentMethod}</span>
                                    </div>
                                  )}
                                </div>

                                <div className="flex gap-2 mt-4">
                                  <Link href={`/track?order=${order.orderNumber}`} className="flex-1">
                                    <Button variant="outline" className="w-full h-8 text-xs rounded-xl gap-1.5">
                                      <Truck className="h-3.5 w-3.5" /> Track Order
                                    </Button>
                                  </Link>
                                  {order.orderStatus === "delivered" && (
                                    <Button variant="outline" className="flex-1 h-8 text-xs rounded-xl gap-1.5">
                                      <Star className="h-3.5 w-3.5" /> Rate & Review
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}

                    <Link href="/shop">
                      <Button className="w-full bg-terracotta hover:bg-terracotta/90 h-11 rounded-2xl gap-2 mt-2">
                        Shop Again <ChevronRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            )}

            {/* Settings tab */}
            {activeTab === "settings" && (
              <div className="space-y-4">
                <SettingsSection title="Account">
                  <SettingsRow icon={MapPin}     label="Saved Addresses"   desc="Manage delivery addresses" />
                  <SettingsRow icon={CreditCard} label="Payment Methods"   desc="Saved cards & UPI IDs" />
                  <SettingsRow icon={Lock}       label="Privacy & Security" desc="Linked accounts, data settings" />
                </SettingsSection>

                <SettingsSection title="Notifications">
                  <SettingsRow icon={Bell}    label="Order Updates"  desc="SMS & email for order status" toggle defaultChecked />
                  <SettingsRow icon={Star}    label="Offers & Deals" desc="Personalised discounts" toggle />
                  <SettingsRow icon={Package} label="Restock Alerts" desc="Know when favourites are back" toggle />
                </SettingsSection>

                <SettingsSection title="More">
                  <SettingsRow icon={Shield}      label="Terms of Service" desc="Read our terms" href="#" />
                  <SettingsRow icon={FileText}    label="Privacy Policy"   desc="How we handle your data" href="#" />
                  <SettingsRow icon={ExternalLink} label="About ValleyNuts"  desc="Our story and mission" href="/why-us" />
                </SettingsSection>

                <button onClick={() => { logout(); router.replace("/"); }}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-earth/15 text-sm text-muted-foreground hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            )}

            {/* Help tab */}
            {activeTab === "help" && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-earth/10 overflow-hidden">
                  {helpTopics.map((topic, i) => {
                    const Icon = topic.icon;
                    return (
                      <div key={topic.label}>
                        <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors text-left group">
                          <div className="h-9 w-9 rounded-xl bg-terracotta/8 flex items-center justify-center shrink-0 group-hover:bg-terracotta/15 transition-colors">
                            <Icon className="h-4 w-4 text-terracotta" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-walnut">{topic.label}</p>
                            <p className="text-xs text-muted-foreground">{topic.desc}</p>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                        </button>
                        {i < helpTopics.length - 1 && <Separator />}
                      </div>
                    );
                  })}
                </div>

                <div className="bg-terracotta/6 border border-terracotta/15 rounded-2xl px-5 py-4 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-terracotta/10 flex items-center justify-center shrink-0">
                    <MessageCircle className="h-5 w-5 text-terracotta" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-walnut">Need help fast?</p>
                    <p className="text-xs text-muted-foreground">Chat with us · Mon–Sat, 9am–7pm IST</p>
                  </div>
                  <Link href="/support">
                    <Button className="bg-terracotta hover:bg-terracotta/90 h-9 rounded-xl text-xs px-4">
                      Chat
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-2 border-terracotta/30 border-t-terracotta animate-spin" />
      </div>
    }>
      <AccountContent />
    </Suspense>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-walnut truncate">{value}</p>
      </div>
    </div>
  );
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 px-1">{title}</p>
      <div className="bg-white rounded-2xl border border-earth/10 overflow-hidden divide-y divide-earth/8">
        {children}
      </div>
    </div>
  );
}

function SettingsRow({
  icon: Icon, label, desc, toggle, defaultChecked, href,
}: {
  icon: React.ElementType; label: string; desc: string;
  toggle?: boolean; defaultChecked?: boolean; href?: string;
}) {
  const [checked, setChecked] = useState(defaultChecked ?? false);
  const content = (
    <div className="flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors group">
      <div className="h-9 w-9 rounded-xl bg-muted flex items-center justify-center shrink-0">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-walnut">{label}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      {toggle ? (
        <button
          onClick={e => { e.preventDefault(); setChecked(v => !v); }}
          className={`relative h-5 w-9 rounded-full transition-colors shrink-0 ${checked ? "bg-terracotta" : "bg-earth/20"}`}
        >
          <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${checked ? "left-4" : "left-0.5"}`} />
        </button>
      ) : (
        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
      )}
    </div>
  );
  if (href) return <Link href={href}>{content}</Link>;
  return <div>{content}</div>;
}
