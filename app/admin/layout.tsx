"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  BarChart3, 
  Settings,
  FileText,
  LogOut,
  Menu,
  ChevronRight,
  Bell,
  Search,
  Sun,
  Moon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Toaster } from "sonner";
import { useState, useEffect } from "react";
import { getAuthToken, removeAuthToken } from "@/lib/cookies";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, badge: null },
  { href: "/admin/products", label: "Products", icon: Package, badge: null },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart, badge: null as string | null },
  { href: "/admin/customers", label: "Customers", icon: Users, badge: null },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3, badge: null },
  { href: "/admin/cms", label: "Content Manager", icon: FileText, badge: null },
  { href: "/admin/settings", label: "Settings", icon: Settings, badge: null },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);

  const [pendingOrders, setPendingOrders] = useState(0);

  useEffect(() => {
    if (pathname === "/admin/login") {
      setIsLoading(false);
      return;
    }
    const token = getAuthToken();
    if (!token) {
      router.push("/admin/login");
    } else {
      setIsAuthenticated(true);
      fetch("/api/admin/analytics?days=30")
        .then((r) => r.json())
        .then((d) => {
          if (d.success && d.data?.overview?.pendingOrders != null) {
            setPendingOrders(d.data.overview.pendingOrders);
          }
        })
        .catch(() => {});
    }
    setIsLoading(false);
  }, [router, pathname]);

  const handleLogout = () => {
    removeAuthToken();
    router.push("/admin/login");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-16 w-16 rounded-2xl overflow-hidden mx-auto shadow-xl animate-pulse">
            <Image src="/logo.png" alt="ValleyNuts" width={64} height={64} className="w-full h-full object-cover" />
          </div>
          <div className="animate-spin h-8 w-8 border-4 border-terracotta border-t-transparent rounded-full mx-auto" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated && pathname !== "/admin/login") {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-terracotta border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  if (pathname === "/admin/login") {
    return (
      <>
        <Toaster richColors position="top-right" />
        {children}
      </>
    );
  }

  const currentPage = navItems.find(item => pathname === item.href || pathname.startsWith(`${item.href}/`));

  return (
    <div className="min-h-screen bg-[#F7F4F0] flex">
      <Toaster richColors position="top-right" />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col bg-walnut text-cream border-r border-cream/10 fixed h-full z-40">
        {/* Logo */}
        <div className="p-5 border-b border-cream/10">
          <Link href="/admin" className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-xl overflow-hidden shadow-lg group-hover:scale-105 transition-transform duration-200">
              <Image src="/logo.png" alt="ValleyNuts" width={40} height={40} className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="font-bold text-base text-white tracking-tight">ValleyNuts</h1>
              <p className="text-xs text-cream/50 font-medium">Admin Panel</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <div className="px-3 pt-2 pb-1">
            <p className="text-[10px] font-bold text-cream/30 uppercase tracking-widest">Main</p>
          </div>
          {navItems.slice(0, 4).map((item) => {
            const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group relative ${
                  isActive 
                    ? "bg-terracotta text-white shadow-md" 
                    : "text-cream/60 hover:bg-white/8 hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4 flex-shrink-0" />
                <span className="font-medium text-sm flex-1">{item.label}</span>
                {(item.href === "/admin/orders" && pendingOrders > 0) || item.badge ? (
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${isActive ? "bg-white/20 text-white" : "bg-terracotta/80 text-white"}`}>
                    {item.href === "/admin/orders" ? pendingOrders : item.badge}
                  </span>
                ) : null}
                {isActive && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
              </Link>
            );
          })}
          
          <div className="px-3 pt-4 pb-1">
            <p className="text-[10px] font-bold text-cream/30 uppercase tracking-widest">Management</p>
          </div>
          {navItems.slice(4).map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group ${
                  isActive 
                    ? "bg-terracotta text-white shadow-md" 
                    : "text-cream/60 hover:bg-white/8 hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4 flex-shrink-0" />
                <span className="font-medium text-sm flex-1">{item.label}</span>
                {isActive && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
              </Link>
            );
          })}
        </nav>

        {/* User Profile & Logout */}
        <div className="p-3 border-t border-cream/10 space-y-2">
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/5">
            <div className="relative flex-shrink-0">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-terracotta to-earth flex items-center justify-center shadow">
                <span className="text-xs font-bold text-white">AD</span>
              </div>
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-400 border-2 border-walnut"></span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-xs text-white truncate">Admin User</p>
              <p className="text-[10px] text-cream/50 truncate">admin@valleynuts.shop</p>
            </div>
          </div>
          <Button 
            variant="ghost"
            className="w-full justify-start gap-2 text-cream/60 hover:text-white hover:bg-white/8 rounded-lg h-9 text-sm"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-walnut text-cream z-50 flex items-center justify-between px-4 border-b border-cream/10 shadow-lg">
        <Link href="/admin" className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg overflow-hidden">
            <Image src="/logo.png" alt="ValleyNuts" width={28} height={28} className="w-full h-full object-cover" />
          </div>
          <span className="font-bold text-sm text-white">ValleyNuts Admin</span>
        </Link>
        
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetTrigger className="lg:hidden inline-flex items-center justify-center h-9 w-9 rounded-lg hover:bg-white/10 transition-colors text-cream">
            <Menu className="h-5 w-5" />
          </SheetTrigger>
          <SheetContent side="right" className="w-64 bg-walnut border-earth/20 p-0">
            <div className="p-5 border-b border-cream/10">
              <span className="font-bold text-white">Navigation</span>
            </div>
            <nav className="p-3 space-y-0.5 overflow-y-auto">
              <div className="px-3 pt-2 pb-1">
                <p className="text-[10px] font-bold text-cream/30 uppercase tracking-widest">Main</p>
              </div>
              {navItems.slice(0, 4).map((item) => {
                const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                      isActive ? "bg-terracotta text-white" : "text-cream/60 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    <span className="font-medium text-sm flex-1">{item.label}</span>
                    {((item.href === "/admin/orders" && pendingOrders > 0) || item.badge) && (
                      <span className="text-xs font-bold px-1.5 py-0.5 rounded-full bg-terracotta/80 text-white">
                        {item.href === "/admin/orders" ? pendingOrders : item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
              <div className="px-3 pt-4 pb-1">
                <p className="text-[10px] font-bold text-cream/30 uppercase tracking-widest">Management</p>
              </div>
              {navItems.slice(4).map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                      isActive ? "bg-terracotta text-white" : "text-cream/60 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    <span className="font-medium text-sm">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-cream/10 absolute bottom-0 left-0 right-0">
              <Button 
                variant="ghost"
                className="w-full justify-start gap-2 text-cream/60 hover:text-white hover:bg-white/8 rounded-lg h-9 text-sm"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 min-h-screen">
        {/* Top Bar */}
        <div className="hidden lg:flex sticky top-0 z-30 h-14 bg-white/80 backdrop-blur-md border-b border-earth/10 items-center justify-between px-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="text-walnut font-semibold">{currentPage?.label || "Dashboard"}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input 
                placeholder="Quick search..." 
                className="pl-9 h-8 w-48 text-sm bg-muted/50 border-earth/20 focus:w-64 transition-all duration-200 rounded-lg"
              />
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8 relative rounded-lg hover:bg-muted">
              <Bell className="h-4 w-4 text-muted-foreground" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-terracotta"></span>
            </Button>
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-terracotta to-earth flex items-center justify-center shadow-sm">
              <span className="text-xs font-bold text-white">AD</span>
            </div>
          </div>
        </div>

        <div className="p-4 lg:p-6 pt-16 lg:pt-6">
          {children}
        </div>
      </main>
    </div>
  );
}
