"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Package, ShoppingCart, Users, BarChart3, Settings, FileText, LogOut,
  Menu, PartyPopper,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Toaster, toast } from "sonner";
import { useState, useEffect } from "react";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/festivals", label: "Festivals", icon: PartyPopper },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/cms", label: "Content Manager", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const isAt = (pathname: string, href: string) => pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));

/** The menu, at the side on wide screens and in a sheet on phones. */
function AdminNav({ pathname, pendingOrders, onChoose }: { pathname: string; pendingOrders: number; onChoose?: () => void }) {
  return (
    <nav aria-label="Admin" className="flex-1 space-y-1 overflow-y-auto p-3">
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = isAt(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onChoose}
            aria-current={active ? "page" : undefined}
            className={`flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${active ? "bg-terracotta text-white" : "text-cream/80 hover:bg-white/10 hover:text-white"}`}
          >
            <Icon className="size-4 shrink-0" />
            <span className="flex-1">{label}</span>
            {href === "/admin/orders" && pendingOrders > 0 && (
              <span className={`rounded-full px-1.5 py-0.5 text-xs font-bold tabular-nums text-white ${active ? "bg-white/25" : "bg-terracotta"}`}>{pendingOrders}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/admin/login";
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [pendingOrders, setPendingOrders] = useState(0);

  useEffect(() => {
    if (isLoginPage) return;
    let cancelled = false;
    // The session cookie is not readable here, so ask the server.
    fetch("/api/admin/session")
      .then((r) => r.json())
      .catch(() => null)
      .then((session) => {
        if (cancelled) return;
        if (!session?.signedIn) {
          setIsAuthenticated(false);
          setIsLoading(false);
          router.replace("/admin/login");
          return;
        }
        setIsAuthenticated(true);
        setIsLoading(false);
        return fetch("/api/admin/analytics?days=30")
          .then((r) => r.json())
          .then((d) => {
            if (!cancelled && d.success && d.data?.overview?.pendingOrders != null) {
              setPendingOrders(d.data.overview.pendingOrders);
            }
          })
          .catch(() => {});
      });
    return () => {
      cancelled = true;
    };
  }, [router, pathname, isLoginPage]);

  const handleLogout = async () => {
    const res = await fetch("/api/admin/session", { method: "DELETE" }).catch(() => null);
    if (!res?.ok) {
      toast.error("Could not sign out. Please try again.");
      return;
    }
    setIsAuthenticated(false);
    router.push("/admin/login");
  };

  if (isLoading && !isLoginPage) {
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

  if (!isAuthenticated && !isLoginPage) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-terracotta border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  if (isLoginPage) {
    return (
      <>
        <Toaster richColors position="top-right" />
        {children}
      </>
    );
  }

  const currentPage = navItems.find(({ href }) => isAt(pathname, href));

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
              <p className="text-base font-bold tracking-tight text-white">ValleyNuts</p>
              <p className="text-xs font-medium text-cream/75">Admin area</p>
            </div>
          </Link>
        </div>

        <AdminNav pathname={pathname} pendingOrders={pendingOrders} />

        <div className="border-t border-cream/10 p-3">
          <Button variant="ghost" className="h-11 w-full justify-start gap-3 rounded-lg px-3 text-sm text-cream/80 hover:bg-white/10 hover:text-white" onClick={handleLogout}>
            <LogOut className="size-4" />
            Sign out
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
          <SheetTrigger aria-label="Open the menu" className="-mr-2 inline-flex size-11 items-center justify-center rounded-lg lg:hidden hover:bg-white/10 transition-colors text-cream">
            <Menu className="h-5 w-5" />
          </SheetTrigger>
          <SheetContent side="right" className="flex w-64 flex-col gap-0 border-earth/20 bg-walnut p-0">
            <SheetTitle className="border-b border-cream/10 p-5 font-bold text-white">Menu</SheetTitle>
            <AdminNav pathname={pathname} pendingOrders={pendingOrders} onChoose={() => setIsMobileMenuOpen(false)} />
            <div className="border-t border-cream/10 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <Button variant="ghost" className="h-11 w-full justify-start gap-3 rounded-lg px-3 text-sm text-cream/80 hover:bg-white/10 hover:text-white" onClick={handleLogout}>
                <LogOut className="size-4" />
                Sign out
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <main className="min-h-screen min-w-0 flex-1 lg:ml-64">
        {/* Top Bar */}
        <div className="hidden lg:flex sticky top-0 z-30 h-14 items-center justify-between border-b border-border bg-card px-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="text-walnut font-semibold">{currentPage?.label || "Dashboard"}</span>
          </div>
          <Link href="/" target="_blank" className="text-sm font-semibold text-terracotta underline-offset-4 hover:underline">Open the shop</Link>
        </div>

        <div className="p-4 lg:p-6 pt-16 lg:pt-6">
          {children}
        </div>
      </main>
    </div>
  );
}
