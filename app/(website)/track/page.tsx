"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Package, Search, Truck, CheckCircle2, Clock, MapPin,
  Phone, Mail, Calendar, ArrowRight, ExternalLink, Copy,
  AlertCircle, Loader2, ChevronRight, Home, Box, PackageCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

interface TrackingEvent {
  status: string;
  location: string;
  timestamp: string;
  description: string;
}

interface OrderTracking {
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
  estimatedDelivery: string;
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: Array<{
    productName: string;
    quantity: number;
    price: number;
  }>;
  courierPartner?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  trackingEvents?: TrackingEvent[];
}

const statusConfig: Record<string, { label: string; color: string; icon: typeof Clock; description: string }> = {
  pending: {
    label: "Order Placed",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Clock,
    description: "Your order has been received and is being processed",
  },
  processing: {
    label: "Processing",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Package,
    description: "We're preparing your order for shipment",
  },
  shipped: {
    label: "Shipped",
    color: "bg-purple-50 text-purple-700 border-purple-200",
    icon: Truck,
    description: "Your order is on its way to you",
  },
  delivered: {
    label: "Delivered",
    color: "bg-sage/15 text-sage border-sage/20",
    icon: CheckCircle2,
    description: "Your order has been delivered successfully",
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-red-50 text-red-600 border-red-200",
    icon: AlertCircle,
    description: "This order has been cancelled",
  },
};

const statusFlow = ["pending", "processing", "shipped", "delivered"];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [tracking, setTracking] = useState<OrderTracking | null>(null);
  const [error, setError] = useState("");

  // Auto-populate order number from URL params
  useEffect(() => {
    const orderParam = searchParams.get('order');
    if (orderParam) {
      setOrderNumber(orderParam.toUpperCase());
      // Auto-track if order number is provided
      setTimeout(() => {
        handleTrack(orderParam.toUpperCase());
      }, 500);
    }
  }, [searchParams]);

  const handleTrack = async (orderNum?: string) => {
    const trackingOrderNumber = orderNum || orderNumber.trim();
    if (!trackingOrderNumber) {
      setError("Please enter an order number");
      return;
    }

    setLoading(true);
    setError("");
    setTracking(null);

    try {
      const res = await fetch(`/api/orders/track?orderNumber=${encodeURIComponent(trackingOrderNumber)}`);
      const data = await res.json();

      if (data.success && data.order) {
        setTracking(data.order);
      } else {
        setError(data.error || "Order not found. Please check your order number and try again.");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyOrderNumber = () => {
    navigator.clipboard.writeText(tracking?.orderNumber || "");
    toast.success("Order number copied!");
  };

  const copyTrackingNumber = () => {
    navigator.clipboard.writeText(tracking?.trackingNumber || "");
    toast.success("Tracking number copied!");
  };

  return (
    <div className="min-h-screen bg-cream/30">
      {/* Hero */}
      <div className="bg-gradient-to-br from-walnut via-walnut/95 to-earth text-white">
        <div className="container mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="max-w-2xl mx-auto text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center mx-auto mb-5"
            >
              <Package className="h-8 w-8 text-white" />
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-3xl sm:text-4xl font-black mb-3"
            >
              Track Your Order
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-white/70 text-sm sm:text-base"
            >
              Enter your order number to see real-time delivery updates
            </motion.p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="container mx-auto px-4 sm:px-6 -mt-8 relative z-10 max-w-2xl">
        <Card className="border-0 shadow-2xl bg-white">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={orderNumber}
                  onChange={(e) => {
                    setOrderNumber(e.target.value.toUpperCase());
                    setError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleTrack()}
                  placeholder="Enter order number (e.g., VN-0001)"
                  className="h-12 pl-11 text-sm border-earth/20 focus:border-terracotta uppercase font-mono"
                />
              </div>
              <Button
                onClick={() => handleTrack()}
                disabled={loading}
                className="bg-terracotta hover:bg-terracotta/90 h-12 px-8 text-sm font-semibold rounded-xl gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Tracking...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4" /> Track Order
                  </>
                )}
              </Button>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <p>{error}</p>
              </motion.div>
            )}

            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <Package className="h-3.5 w-3.5" />
              <span>Order number can be found in your confirmation email or account page</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tracking Results */}
      <AnimatePresence mode="wait">
        {tracking && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="container mx-auto px-4 sm:px-6 py-8 max-w-4xl"
          >
            {/* Order Header */}
            <Card className="border-0 shadow-sm bg-white mb-4">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h2 className="text-xl font-bold text-walnut">Order {tracking.orderNumber}</h2>
                      <button onClick={copyOrderNumber} className="text-muted-foreground hover:text-terracotta transition-colors">
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Placed on {new Date(tracking.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={`${statusConfig[tracking.orderStatus]?.color || "bg-muted"} border text-sm px-3 py-1.5 font-semibold`}>
                      {statusConfig[tracking.orderStatus]?.label || tracking.orderStatus}
                    </Badge>
                  </div>
                </div>

                {tracking.courierPartner && tracking.trackingNumber && (
                  <div className="flex flex-col sm:flex-row gap-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Courier Partner</p>
                      <p className="text-sm font-bold text-walnut">{tracking.courierPartner}</p>
                    </div>
                    <Separator orientation="vertical" className="hidden sm:block" />
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Tracking Number</p>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-mono font-bold text-walnut">{tracking.trackingNumber}</p>
                        <button onClick={copyTrackingNumber} className="text-muted-foreground hover:text-terracotta transition-colors">
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    {tracking.trackingUrl && (
                      <>
                        <Separator orientation="vertical" className="hidden sm:block" />
                        <div className="flex items-end">
                          <a href={tracking.trackingUrl} target="_blank" rel="noopener noreferrer">
                            <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-blue-300 hover:bg-blue-100">
                              Track on {tracking.courierPartner} <ExternalLink className="h-3 w-3" />
                            </Button>
                          </a>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Status Timeline */}
            <Card className="border-0 shadow-sm bg-white mb-4">
              <CardContent className="p-6">
                <h3 className="text-base font-bold text-walnut mb-5">Delivery Status</h3>
                <div className="relative">
                  {/* Progress line */}
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-earth/15" />
                  <div
                    className="absolute left-4 top-0 w-0.5 bg-sage transition-all duration-500"
                    style={{
                      height: `${(statusFlow.indexOf(tracking.orderStatus) / (statusFlow.length - 1)) * 100}%`,
                    }}
                  />

                  {/* Status steps */}
                  <div className="space-y-6">
                    {statusFlow.map((status, index) => {
                      const config = statusConfig[status];
                      const Icon = config.icon;
                      const currentIndex = statusFlow.indexOf(tracking.orderStatus);
                      const isCompleted = index <= currentIndex && tracking.orderStatus !== "cancelled";
                      const isCurrent = index === currentIndex && tracking.orderStatus !== "cancelled";

                      return (
                        <div key={status} className="relative flex items-start gap-4">
                          <div
                            className={`relative z-10 h-8 w-8 rounded-full flex items-center justify-center border-2 transition-all ${
                              isCompleted
                                ? "bg-sage border-sage shadow-lg shadow-sage/20"
                                : "bg-white border-earth/20"
                            }`}
                          >
                            <Icon className={`h-4 w-4 ${isCompleted ? "text-white" : "text-muted-foreground"}`} />
                          </div>
                          <div className="flex-1 pt-0.5">
                            <p className={`text-sm font-bold ${isCurrent ? "text-walnut" : isCompleted ? "text-sage" : "text-muted-foreground"}`}>
                              {config.label}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">{config.description}</p>
                            {isCurrent && tracking.estimatedDelivery && (
                              <div className="flex items-center gap-1.5 mt-2 text-xs text-terracotta">
                                <Calendar className="h-3.5 w-3.5" />
                                <span>Est. delivery: {new Date(tracking.estimatedDelivery).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {tracking.orderStatus === "cancelled" && (
                  <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-red-900">Order Cancelled</p>
                      <p className="text-xs text-red-700 mt-1">
                        This order has been cancelled. If you have any questions, please contact our support team.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tracking Events (if available from courier) */}
            {tracking.trackingEvents && tracking.trackingEvents.length > 0 && (
              <Card className="border-0 shadow-sm bg-white mb-4">
                <CardContent className="p-6">
                  <h3 className="text-base font-bold text-walnut mb-4">Tracking History</h3>
                  <div className="space-y-3">
                    {tracking.trackingEvents.map((event, index) => (
                      <div key={index} className="flex gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
                        <div className="h-8 w-8 rounded-lg bg-white border border-earth/10 flex items-center justify-center shrink-0">
                          <MapPin className="h-4 w-4 text-terracotta" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-walnut">{event.description}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{event.location}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(event.timestamp).toLocaleString("en-IN", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Delivery Address */}
            <Card className="border-0 shadow-sm bg-white mb-4">
              <CardContent className="p-6">
                <h3 className="text-base font-bold text-walnut mb-4">Delivery Address</h3>
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-xl">
                  <div className="h-9 w-9 rounded-lg bg-white border border-earth/10 flex items-center justify-center shrink-0">
                    <Home className="h-4 w-4 text-terracotta" />
                  </div>
                  <div>
                    <p className="text-sm text-walnut leading-relaxed">
                      {tracking.shippingAddress.line1}
                      {tracking.shippingAddress.line2 && `, ${tracking.shippingAddress.line2}`}
                    </p>
                    <p className="text-sm text-walnut">
                      {tracking.shippingAddress.city}, {tracking.shippingAddress.state} – {tracking.shippingAddress.pincode}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card className="border-0 shadow-sm bg-white mb-4">
              <CardContent className="p-6">
                <h3 className="text-base font-bold text-walnut mb-4">Order Items ({tracking.items.length})</h3>
                <div className="space-y-2">
                  {tracking.items.map((item, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30">
                      <div className="h-10 w-10 rounded-lg bg-white border border-earth/10 flex items-center justify-center shrink-0">
                        <Box className="h-4 w-4 text-terracotta" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-walnut">{item.productName}</p>
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm font-bold text-walnut">₹{Math.round(item.price / 100).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
                <Separator className="my-4" />
                <div className="flex justify-between items-center">
                  <p className="text-sm font-semibold text-walnut">Total Amount</p>
                  <p className="text-xl font-black text-walnut">₹{Math.round(tracking.total / 100).toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>

            {/* Help */}
            <Card className="border-0 shadow-sm bg-gradient-to-r from-terracotta/5 to-gold/5 border-terracotta/20">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-terracotta/10 flex items-center justify-center shrink-0">
                    <Phone className="h-5 w-5 text-terracotta" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-walnut mb-1">Need Help?</h3>
                    <p className="text-xs text-muted-foreground mb-3">
                      Our support team is here to help with any questions about your order.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Link href="/support">
                        <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-earth/20">
                          <Mail className="h-3 w-3" /> Contact Support
                        </Button>
                      </Link>
                      <Link href="/account?tab=orders">
                        <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-earth/20">
                          <Package className="h-3 w-3" /> View All Orders
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {!tracking && !loading && !error && (
        <div className="container mx-auto px-4 sm:px-6 py-16 max-w-2xl text-center">
          <div className="h-20 w-20 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-5">
            <Package className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h2 className="text-xl font-bold text-walnut mb-2">Track Your Order</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Enter your order number above to see real-time delivery updates and tracking information.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/account?tab=orders">
              <Button variant="outline" className="gap-2 rounded-xl h-10 border-earth/20">
                <Package className="h-4 w-4" /> View My Orders
              </Button>
            </Link>
            <Link href="/shop">
              <Button className="bg-terracotta hover:bg-terracotta/90 gap-2 rounded-xl h-10">
                Continue Shopping <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}


export default function TrackOrderPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-cream/30 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-2 border-terracotta/30 border-t-terracotta animate-spin" />
          <p className="text-sm text-muted-foreground">Loading tracking page...</p>
        </div>
      </div>
    }>
      <TrackOrderContent />
    </Suspense>
  );
}
