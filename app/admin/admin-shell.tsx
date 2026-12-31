"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { BarChart3, ExternalLink, LayoutDashboard, LogOut, Menu, Package, PanelTop, PartyPopper, Settings, ShoppingCart, Users } from "lucide-react";
import { Toaster, toast } from "sonner";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { Stage } from "@/lib/order-stage";
import { cn } from "@/lib/utils";
import { askAdmin, goToSignIn } from "./admin-fetch";
import { useToPack } from "./to-pack";
import { useFresh } from "./use-fresh";

const pages = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/front-page", label: "Front page", icon: PanelTop },
  { href: "/admin/festivals", label: "Festivals", icon: PartyPopper },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

/** The menu, at the side on wide screens and in a sheet on phones. */
function AdminNav({ pathname, toPack, onChoose }: { pathname: string; toPack: number; onChoose?: () => void }) {
  return (
    <nav aria-label="Admin" className="flex-1 space-y-1 overflow-y-auto p-3">
      {pages.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={onChoose}
            aria-current={active ? "page" : undefined}
            className={cn("flex h-11 items-center gap-3 rounded-lg px-3 text-base font-medium lg:text-[0.9375rem]", active ? "bg-terracotta text-white" : "text-cream/85 hover:bg-white/10 hover:text-white")}
          >
            <Icon className="size-4.5 shrink-0" strokeWidth={1.75} />
            <span className="flex-1">{label}</span>
            {href === "/admin/orders" && toPack > 0 && (
              <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold tabular-nums text-white", active ? "bg-white/25" : "bg-terracotta")}>
                {toPack}<span className="sr-only"> to pack</span>
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-3 rounded-lg">
      <Image src="/logo-mark.png" alt="" width={36} height={36} className="size-9 rounded-full" />
      <span className="leading-tight">
        <span className="block font-heading text-lg text-white">ValleyNuts</span>
        <span className="block text-xs text-cream/75">Admin area</span>
      </span>
    </Link>
  );
}

function Wait({ children }: { children: string }) {
  return <p role="status" className="grid min-h-dvh place-items-center bg-background p-6 text-center text-muted-foreground">{children}</p>;
}

const SIGNED_OUT = "valleynuts-admin-signed-out";

/** `signedIn` is what the server saw when the page was loaded. Every page change asks again. */
export function AdminShell({ signedIn, children }: { signedIn: boolean; children: React.ReactNode }) {
  const pathname = usePathname();
  const isSignInPage = pathname === "/admin/login";
  const [menuOpen, setMenuOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { toPack, look } = useToPack();

  const router = useRouter();

  const count = useCallback(async () => {
    if (isSignInPage || !signedIn) return;
    // The page itself says what is wrong.
    const answer = await askAdmin<{ counts: Record<Stage, number> }>("/api/admin/orders/count").catch(() => null);
    if (answer && look(answer.counts)) {
      toast.success("A new order has come in", { duration: 15_000, action: { label: "See it", onClick: () => router.push("/admin/orders") } });
    }
  }, [isSignInPage, signedIn, look, router]);
  useFresh(count);

  useEffect(() => {
    if (isSignInPage) return;
    if (!signedIn) return goToSignIn();
    const timer = setTimeout(count, 0);
    return () => clearTimeout(timer);
  }, [isSignInPage, signedIn, pathname, count]);

  // Signing out in one tab closes the others too: they still hold names and addresses.
  useEffect(() => {
    if (isSignInPage) return;
    const tabs = new BroadcastChannel(SIGNED_OUT);
    tabs.onmessage = () => goToSignIn("out");
    return () => tabs.close();
  }, [isSignInPage]);

  const signOut = async () => {
    setLeaving(true);
    const response = await fetch("/api/admin/session", { method: "DELETE" }).catch(() => null);
    if (response?.ok) {
      const tabs = new BroadcastChannel(SIGNED_OUT);
      tabs.postMessage("out");
      tabs.close();
      return goToSignIn("out");
    }
    setLeaving(false);
    toast.error("You are still signed in. Check the internet and try again.");
  };

  if (isSignInPage) return children;
  if (!signedIn) return <Wait>Opening the sign-in page…</Wait>;
  if (leaving) return <Wait>Signing you out…</Wait>;

  const title = pages.find(({ href }) => href === pathname)?.label ?? "Admin";
  return (
    <div className="min-h-dvh bg-background print:min-h-0 print:bg-white">
      <Toaster position="top-center" toastOptions={{ duration: 4000, style: { fontFamily: "inherit", fontSize: "0.9375rem" } }} />

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col bg-walnut lg:flex print:hidden">
        <div className="border-b border-cream/10 p-4"><Brand /></div>
        <AdminNav pathname={pathname} toPack={toPack} />
      </aside>

      <div className="lg:ml-60 print:ml-0">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-cream/10 bg-walnut px-4 lg:border-border lg:bg-card lg:px-8 print:hidden">
          <div className="min-w-0 flex-1 lg:hidden"><Brand /></div>
          <p className="hidden min-w-0 flex-1 truncate text-base font-semibold text-walnut lg:block">{title}</p>
          <Link href="/" target="_blank" className="hidden h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-terracotta underline-offset-4 hover:underline lg:inline-flex">
            Open the shop <ExternalLink className="size-4" />
          </Link>
          <button type="button" onClick={signOut} className="inline-flex h-11 items-center gap-2 rounded-lg border border-cream/30 px-3 text-sm font-semibold text-cream hover:bg-white/10 lg:border-walnut/25 lg:px-4 lg:text-walnut lg:hover:bg-walnut/5">
            <LogOut className="size-4" /> Sign out
          </button>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger aria-label="Menu" className="relative -mr-2 grid size-11 place-items-center rounded-lg text-cream hover:bg-white/10 lg:hidden">
              <Menu className="size-6" />
              {toPack > 0 && <span className="absolute right-1.5 top-1.5 size-2.5 rounded-full bg-gold ring-2 ring-walnut" />}
            </SheetTrigger>
            <SheetContent side="right" className="flex w-72 flex-col gap-0 border-0 bg-walnut p-0 text-cream">
              <SheetTitle className="flex h-16 items-center border-b border-cream/10 px-5 text-lg text-white">Menu</SheetTitle>
              <AdminNav pathname={pathname} toPack={toPack} onChoose={() => setMenuOpen(false)} />
              <Link href="/" target="_blank" className="flex h-14 items-center gap-3 border-t border-cream/10 px-6 text-base font-medium text-cream/85 pb-[env(safe-area-inset-bottom)]">
                <ExternalLink className="size-4.5" strokeWidth={1.75} /> Open the shop
              </Link>
            </SheetContent>
          </Sheet>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8 print:p-0">{children}</main>
      </div>
    </div>
  );
}
