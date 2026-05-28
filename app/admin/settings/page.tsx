"use client";

import { useState, useEffect } from "react";
import { 
  Store, Truck, CreditCard, Bell, Shield, Globe, User, Palette,
  Save, Eye, EyeOff, Key, AlertCircle, CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export default function SettingsPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [settings, setSettings] = useState({
    storeName: "ValleyNuts",
    storeEmail: "hello@valleynuts.shop",
    storePhone: "+91 98765 00000",
    storeAddress: "123 Business Park, Mumbai, Maharashtra 400001",
    currency: "INR",
    timezone: "Asia/Kolkata",
    language: "en",
    freeShippingThreshold: 499,
    standardShipping: 49,
    expressShipping: 99,
    enableCOD: true,
    enableUPI: true,
    enableCards: true,
    enableNetBanking: false,
    lowStockAlert: 10,
    emailNotifications: true,
    smsNotifications: false,
    orderConfirmation: true,
    shippingUpdates: true,
    reviewAlerts: true,
    maintenanceMode: false,
    allowGuestCheckout: true,
    requireEmailVerification: false,
    twoFactorAuth: false,
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/settings");
        const data = await res.json();
        if (data.success && data.settings) {
          const { updatedAt: _, ...rest } = data.settings;
          setSettings((s) => ({ ...s, ...rest }));
        }
      } catch {
        toast.error("Failed to load settings");
      }
    })();
  }, []);

  const handleSave = async (section: string) => {
    try {
      const { currentPassword, newPassword, confirmPassword, ...toSave } = settings;
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toSave),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`${section} settings saved successfully`);
      } else {
        toast.error(data.error || "Save failed");
      }
    } catch {
      toast.error("Failed to save settings");
    }
  };

  const handlePasswordChange = () => {
    if (!settings.currentPassword || !settings.newPassword) {
      toast.error("Please fill in all password fields");
      return;
    }
    if (settings.newPassword !== settings.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    if (settings.newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    toast.success("Password changed successfully");
    setSettings({ ...settings, currentPassword: "", newPassword: "", confirmPassword: "" });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-walnut">Settings</h1>
          <p className="text-sm text-muted-foreground">Configure your store preferences</p>
        </div>
      </div>

      <Tabs defaultValue="general" className="space-y-5">
        <TabsList className="bg-white border border-earth/15 p-1 h-auto flex-wrap gap-1">
          {[
            { value: "general", icon: Store, label: "General" },
            { value: "shipping", icon: Truck, label: "Shipping" },
            { value: "payments", icon: CreditCard, label: "Payments" },
            { value: "notifications", icon: Bell, label: "Notifications" },
            { value: "security", icon: Shield, label: "Security" },
          ].map(t => (
            <TabsTrigger key={t.value} value={t.value}
              className="text-xs gap-1.5 data-active:bg-walnut data-active:text-white h-8">
              <t.icon className="h-3.5 w-3.5" />{t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* General */}
        <TabsContent value="general" className="space-y-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-walnut text-base flex items-center gap-2">
                <Store className="h-4 w-4 text-terracotta" /> Store Information
              </CardTitle>
              <CardDescription className="text-xs">Basic details about your store</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Store Name</Label>
                  <Input value={settings.storeName} onChange={(e) => setSettings({...settings, storeName: e.target.value})} className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Store Email</Label>
                  <Input type="email" value={settings.storeEmail} onChange={(e) => setSettings({...settings, storeEmail: e.target.value})} className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Phone Number</Label>
                  <Input value={settings.storePhone} onChange={(e) => setSettings({...settings, storePhone: e.target.value})} className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Currency</Label>
                  <Select value={settings.currency} onValueChange={(v) => v && setSettings({...settings, currency: v})}>
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INR">INR (₹) - Indian Rupee</SelectItem>
                      <SelectItem value="USD">USD ($) - US Dollar</SelectItem>
                      <SelectItem value="EUR">EUR (€) - Euro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Timezone</Label>
                  <Select value={settings.timezone} onValueChange={(v) => v && setSettings({...settings, timezone: v})}>
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Asia/Kolkata">Asia/Kolkata (IST)</SelectItem>
                      <SelectItem value="UTC">UTC</SelectItem>
                      <SelectItem value="America/New_York">America/New_York (EST)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Language</Label>
                  <Select value={settings.language} onValueChange={(v) => v && setSettings({...settings, language: v})}>
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="hi">Hindi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Store Address</Label>
                <Textarea value={settings.storeAddress} onChange={(e) => setSettings({...settings, storeAddress: e.target.value})} rows={2} className="resize-none" />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-walnut">Maintenance Mode</p>
                  <p className="text-xs text-muted-foreground">Temporarily disable the storefront for visitors</p>
                </div>
                <Switch checked={settings.maintenanceMode} onCheckedChange={(v) => setSettings({...settings, maintenanceMode: v})} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-walnut">Guest Checkout</p>
                  <p className="text-xs text-muted-foreground">Allow customers to checkout without an account</p>
                </div>
                <Switch checked={settings.allowGuestCheckout} onCheckedChange={(v) => setSettings({...settings, allowGuestCheckout: v})} />
              </div>
              <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5" onClick={() => handleSave("General")}>
                <Save className="h-3.5 w-3.5" /> Save General Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Shipping */}
        <TabsContent value="shipping" className="space-y-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-walnut text-base flex items-center gap-2">
                <Truck className="h-4 w-4 text-terracotta" /> Shipping Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Free Shipping Threshold (₹)</Label>
                  <Input type="number" value={settings.freeShippingThreshold}
                    onChange={(e) => setSettings({...settings, freeShippingThreshold: parseInt(e.target.value)})} className="h-9" />
                  <p className="text-xs text-muted-foreground">Orders above this get free shipping</p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Standard Shipping (₹)</Label>
                  <Input type="number" value={settings.standardShipping}
                    onChange={(e) => setSettings({...settings, standardShipping: parseInt(e.target.value)})} className="h-9" />
                  <p className="text-xs text-muted-foreground">5-7 business days</p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Express Shipping (₹)</Label>
                  <Input type="number" value={settings.expressShipping}
                    onChange={(e) => setSettings({...settings, expressShipping: parseInt(e.target.value)})} className="h-9" />
                  <p className="text-xs text-muted-foreground">1-2 business days</p>
                </div>
              </div>
              <div className="p-4 bg-sage/10 rounded-xl border border-sage/20">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="h-4 w-4 text-sage" />
                  <p className="text-sm font-semibold text-walnut">Current Shipping Summary</p>
                </div>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  <li>• Free shipping on orders above ₹{settings.freeShippingThreshold}</li>
                  <li>• Standard delivery: ₹{settings.standardShipping} (5-7 days)</li>
                  <li>• Express delivery: ₹{settings.expressShipping} (1-2 days)</li>
                </ul>
              </div>
              <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5" onClick={() => handleSave("Shipping")}>
                <Save className="h-3.5 w-3.5" /> Save Shipping Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payments */}
        <TabsContent value="payments" className="space-y-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-walnut text-base flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-terracotta" /> Payment Methods
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { key: "enableCOD", label: "Cash on Delivery", desc: "Accept cash payments on delivery", badge: "Popular", badgeColor: "bg-sage/15 text-sage" },
                { key: "enableUPI", label: "UPI Payments", desc: "Google Pay, PhonePe, Paytm, BHIM", badge: "Recommended", badgeColor: "bg-blue-100 text-blue-700" },
                { key: "enableCards", label: "Credit / Debit Cards", desc: "Visa, Mastercard, RuPay, Amex", badge: null, badgeColor: "" },
                { key: "enableNetBanking", label: "Net Banking", desc: "All major Indian banks supported", badge: null, badgeColor: "" },
              ].map(({ key, label, desc, badge, badgeColor }) => (
                <div key={key} className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-earth/10 hover:border-earth/20 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-white border border-earth/15 flex items-center justify-center">
                      <CreditCard className="h-5 w-5 text-earth" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-walnut">{label}</p>
                        {badge && <Badge className={`${badgeColor} text-[10px] px-1.5 py-0`}>{badge}</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                  </div>
                  <Switch checked={settings[key as keyof typeof settings] as boolean}
                    onCheckedChange={(v) => setSettings({...settings, [key]: v})} />
                </div>
              ))}
              <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5 mt-2" onClick={() => handleSave("Payment")}>
                <Save className="h-3.5 w-3.5" /> Save Payment Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className="space-y-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-walnut text-base flex items-center gap-2">
                <Bell className="h-4 w-4 text-terracotta" /> Notification Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Channels</p>
                {[
                  { key: "emailNotifications", label: "Email Notifications", desc: "Receive all alerts via email" },
                  { key: "smsNotifications", label: "SMS Notifications", desc: "Receive critical alerts via SMS" },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-walnut">{label}</p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                    <Switch checked={settings[key as keyof typeof settings] as boolean}
                      onCheckedChange={(v) => setSettings({...settings, [key]: v})} />
                  </div>
                ))}
              </div>
              <Separator />
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Alert Types</p>
                {[
                  { key: "orderConfirmation", label: "Order Confirmations", desc: "When a new order is placed" },
                  { key: "shippingUpdates", label: "Shipping Updates", desc: "When order status changes" },
                  { key: "reviewAlerts", label: "New Reviews", desc: "When customers leave reviews" },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-walnut">{label}</p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                    <Switch checked={settings[key as keyof typeof settings] as boolean}
                      onCheckedChange={(v) => setSettings({...settings, [key]: v})} />
                  </div>
                ))}
              </div>
              <Separator />
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Low Stock Alert Threshold (units)</Label>
                <Input type="number" value={settings.lowStockAlert}
                  onChange={(e) => setSettings({...settings, lowStockAlert: parseInt(e.target.value)})} className="h-9 w-40" />
                <p className="text-xs text-muted-foreground">Get alerted when product stock falls below this number</p>
              </div>
              <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5" onClick={() => handleSave("Notification")}>
                <Save className="h-3.5 w-3.5" /> Save Notification Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security" className="space-y-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-walnut text-base flex items-center gap-2">
                <Key className="h-4 w-4 text-terracotta" /> Change Password
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 max-w-md">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Current Password</Label>
                  <div className="relative">
                    <Input type={showPassword ? "text" : "password"} value={settings.currentPassword}
                      onChange={(e) => setSettings({...settings, currentPassword: e.target.value})}
                      placeholder="Enter current password" className="h-9 pr-10" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-walnut">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">New Password</Label>
                  <Input type="password" value={settings.newPassword}
                    onChange={(e) => setSettings({...settings, newPassword: e.target.value})}
                    placeholder="Min. 8 characters" className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Confirm New Password</Label>
                  <Input type="password" value={settings.confirmPassword}
                    onChange={(e) => setSettings({...settings, confirmPassword: e.target.value})}
                    placeholder="Repeat new password" className="h-9" />
                </div>
                <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5" onClick={handlePasswordChange}>
                  <Key className="h-3.5 w-3.5" /> Update Password
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-walnut text-base flex items-center gap-2">
                <Shield className="h-4 w-4 text-terracotta" /> Security Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { key: "twoFactorAuth", label: "Two-Factor Authentication", desc: "Add an extra layer of security to your account", badge: "Recommended" },
                { key: "requireEmailVerification", label: "Require Email Verification", desc: "New customers must verify their email before ordering", badge: null },
              ].map(({ key, label, desc, badge }) => (
                <div key={key} className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-earth/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-walnut">{label}</p>
                      {badge && <Badge className="bg-sage/15 text-sage text-[10px] px-1.5 py-0">{badge}</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                  <Switch checked={settings[key as keyof typeof settings] as boolean}
                    onCheckedChange={(v) => setSettings({...settings, [key]: v})} />
                </div>
              ))}
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-amber-800">Demo Environment</p>
                    <p className="text-xs text-amber-700 mt-0.5">This is a demo admin panel. Security features are simulated and not enforced in production.</p>
                  </div>
                </div>
              </div>
              <Button size="sm" className="bg-terracotta hover:bg-terracotta/90 h-9 gap-1.5" onClick={() => handleSave("Security")}>
                <Save className="h-3.5 w-3.5" /> Save Security Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
