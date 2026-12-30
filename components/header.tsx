"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowLeft, ChevronRight, LogOut, Menu, Search, ShoppingBag, User } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { DELIVERY, SHOP_GROUPS } from "@/lib/shop-facts";
import { useCart } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import { groupIcons } from "@/components/site/icons";
import { SearchPanel } from "@/components/site/search-panel";
import { Container } from "@/components/site/section";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const shopLinks = [
  { href: "/shop", label: "Shop all" },
  ...SHOP_GROUPS.map((group) => ({ href: `/shop?category=${group.category}`, label: group.label })),
  { href: "/gifting", label: "Gifts" },
];

const moreLinks = [
  { href: "/why-us", label: "Our story" },
  { href: "/blog", label: "Blog" },
];

const helpLinks = [
  { href: "/track", label: "Track an order" },
  { href: "/nutrition", label: "Nutrition guide" },
  { href: "/support", label: "Help and contact" },
];

const iconButton =
  "relative grid size-11 shrink-0 place-items-center rounded-lg text-walnut transition-colors hover:bg-walnut/5 focus-visible:outline-2";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Image src="/logo-mark.png" alt="" width={40} height={40} className="size-10 rounded-full" />
      <span className="font-heading text-[1.375rem] leading-none text-walnut">ValleyNuts</span>
    </span>
  );
}

/** `greeting` is the line of a running festival, and its own dark colour if it has one. */
export function Header({ greeting }: { greeting: { text: string; ground: string | null } | null }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { items, setIsOpen } = useCart();
  const { user, openAuth, logout } = useAuth();
  // The saved cart is only known in the browser, so the first drawing must not show it.
  const mounted = useMounted();
  const pieces = mounted ? items.reduce((sum, item) => sum + item.quantity, 0) : 0;

  // While paying, nothing else asks for attention.
  if (pathname.startsWith("/checkout")) {
    return (
      <header className="border-b border-border bg-background print:hidden">
        <Container className="flex h-16 items-center justify-between gap-2 lg:h-[4.5rem]">
          <Link href="/" aria-label="ValleyNuts home" className="shrink-0 rounded-lg"><Logo /></Link>
          <Link href="/shop" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-terracotta underline-offset-4 hover:underline"><ArrowLeft className="size-4" /> Back to the shop</Link>
        </Container>
      </header>
    );
  }

  return (
    <>
      <p className="bg-deodar px-4 py-2 text-center text-xs text-cream sm:text-sm print:hidden" style={greeting?.ground ? { background: greeting.ground } : undefined}>
        {greeting ? (
          <>
            <span aria-hidden="true" className="mr-2 text-gold">✦</span>{greeting.text}<span aria-hidden="true" className="mx-2 text-gold max-sm:hidden">✦</span>
            <span className="hidden sm:inline">{DELIVERY.free}</span>
          </>
        ) : (
          <>{DELIVERY.free}<span className="hidden sm:inline"> · {DELIVERY.cod}</span></>
        )}
      </p>

      <header className="sticky top-0 z-40 border-b border-border bg-background print:hidden">
        <Container className="flex h-16 items-center gap-2 lg:h-[4.5rem]">
          <Link href="/" aria-label="ValleyNuts home" className="shrink-0 rounded-lg"><Logo /></Link>

          <nav aria-label="Shop" className="ml-6 hidden min-w-0 flex-1 items-center xl:ml-10 lg:flex">
            {[...shopLinks, ...moreLinks].map((link) => (
              <NavLink key={link.href} {...link} pathname={pathname} />
            ))}
          </nav>

          <div className="ml-auto flex items-center">
            <button type="button" className={iconButton} aria-label="Search" onClick={() => setSearchOpen(true)}>
              <Search className="size-5" />
            </button>
            {user ? (
              <Link href="/account" className={cn(iconButton, "hidden lg:grid")} aria-label="Your account">
                <span className="grid size-8 place-items-center rounded-full bg-walnut text-sm font-semibold text-white">
                  {(user.displayName?.[0] ?? "U").toUpperCase()}
                </span>
              </Link>
            ) : (
              <button type="button" className={cn(iconButton, "hidden lg:grid")} aria-label="Sign in" onClick={openAuth}>
                <User className="size-5" />
              </button>
            )}
            <button
              type="button"
              className={iconButton}
              aria-label={pieces ? `Cart, ${pieces} ${pieces === 1 ? "item" : "items"}` : "Cart"}
              onClick={() => setIsOpen(true)}
            >
              <ShoppingBag className="size-5" />
              {pieces > 0 && (
                <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-terracotta px-1 text-[0.6875rem] font-bold tabular-nums text-white">
                  {pieces > 99 ? "99+" : pieces}
                </span>
              )}
            </button>

            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger render={<button type="button" className={cn(iconButton, "-mr-2 lg:hidden")} aria-label="Menu" />}>
                <Menu className="size-6" />
              </SheetTrigger>
              <SheetContent side="right" className="gap-0 overflow-y-auto overscroll-contain bg-background data-[side=right]:w-full data-[side=right]:sm:max-w-sm">
                <div className="flex h-16 shrink-0 items-center px-4"><SheetTitle className="sr-only">Menu</SheetTitle><Logo /></div>
                <MenuLinks title="Shop" links={shopLinks} withIcons />
                <MenuLinks title="About" links={moreLinks} />
                <MenuLinks title="Help" links={helpLinks} />
                <div className="mt-auto border-t border-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  {user ? (
                    <div className="space-y-3">
                      <p className="truncate text-sm text-muted-foreground">Signed in as <span className="font-semibold text-walnut">{user.displayName ?? user.phoneNumber ?? user.email}</span></p>
                      <div className="grid grid-cols-2 gap-2">
                        <SheetClose render={<Button variant="quiet" size="touch" render={<Link href="/account" />} nativeButton={false} />} nativeButton={false}>My account</SheetClose>
                        <Button variant="quiet" size="touch" onClick={() => { logout(); setMenuOpen(false); }}><LogOut /> Sign out</Button>
                      </div>
                    </div>
                  ) : (
                    <Button variant="cta" size="xl" className="w-full" onClick={() => { setMenuOpen(false); openAuth(); }}><User /> Sign in</Button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </Container>
      </header>

      <SearchPanel open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}

function NavLink({ href, label, pathname }: { href: string; label: string; pathname: string }) {
  // The groups are filters of one page, so only whole pages are marked as current.
  const current = !href.includes("?") && (pathname === href || pathname.startsWith(`${href}/`));
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        "flex h-11 items-center whitespace-nowrap rounded-lg px-2.5 text-[0.9375rem] font-medium text-walnut underline-offset-8 decoration-2 decoration-terracotta hover:underline xl:px-3.5",
        current && "underline"
      )}
    >
      {label}
    </Link>
  );
}

function MenuLinks({ title, links, withIcons }: { title: string; links: { href: string; label: string }[]; withIcons?: boolean }) {
  return (
    <nav aria-label={title} className="border-t border-border px-4 py-3">
      <p className="pb-1 pt-1 text-sm font-semibold text-muted-foreground">{title}</p>
      <ul>
        {links.map(({ href, label }) => {
          const Icon = groupIcons[href.split("category=")[1] ?? (href === "/gifting" ? "gift-boxes" : "")];
          return (
            <li key={href}>
              <SheetClose nativeButton={false} render={<Link href={href} className="flex h-12 items-center gap-3 text-lg text-walnut" />}>
                {withIcons && (Icon ? <Icon className="size-6 text-terracotta" /> : <ShoppingBag className="size-6 text-terracotta" strokeWidth={1.5} />)}
                {label}
                <ChevronRight className="ml-auto size-4 text-earth" />
              </SheetClose>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Home, shop, gifts, cart and account under the thumb. Hidden where a page has its own bar at the bottom. */
export function PhoneBar() {
  const pathname = usePathname();
  const { items, setIsOpen } = useCart();
  const { user, openAuth } = useAuth();
  const mounted = useMounted();
  const pieces = mounted ? items.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const hidden = pathname.startsWith("/product/") || pathname.startsWith("/checkout");

  // Turns on --phone-bar in globals.css, so other fixed parts, such as the cookie notice, sit above the bar.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-phone-bar", !hidden);
  }, [hidden]);

  if (hidden) return null;
  const style = "flex h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground aria-[current=page]:text-terracotta";
  const Gift = groupIcons["gift-boxes"];
  const at = (href: string) => (pathname === href ? "page" as const : undefined);
  return (
    <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-background pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden [@media(max-height:30rem)]:hidden">
      <Link href="/" className={style} aria-current={at("/")}><HomeIcon /> Home</Link>
      <Link href="/shop" className={style} aria-current={at("/shop")}><Search className="size-5" /> Shop</Link>
      <Link href="/gifting" className={style} aria-current={at("/gifting")}><Gift className="size-5" /> Gifts</Link>
      <button type="button" className={style} onClick={() => setIsOpen(true)}>
        <span className="relative">
          <ShoppingBag className="size-5" />
          {pieces > 0 && <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-terracotta px-1 text-[0.6875rem] font-bold leading-none text-white">{pieces > 99 ? "99+" : pieces}</span>}
        </span>
        Cart
      </button>
      {user ? (
        <Link href="/account" className={style} aria-current={at("/account")}><User className="size-5" /> Account</Link>
      ) : (
        <button type="button" className={style} onClick={openAuth}><User className="size-5" /> Sign in</button>
      )}
    </nav>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3 11 9-8 9 8M5 9.5V20h14V9.5M10 20v-6h4v6" />
    </svg>
  );
}
