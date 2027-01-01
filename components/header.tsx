"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowLeft, ChevronRight, LogOut, Menu, Search, ShoppingBag, User } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import type { ShopGroup } from "@/lib/groups-on-sale";
import { useCart } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { useDeliveryTexts } from "@/lib/use-shop-rules";
import { cn } from "@/lib/utils";
import { useDress, useFestival } from "@/components/festival/use-festival";
import { groupIcons } from "@/components/site/icons";
import { ShopMenu } from "@/components/shop-menu";
import { SearchPanel } from "@/components/site/search-panel";
import { Container } from "@/components/site/section";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const gifts = { href: "/gifting", label: "Gifts" };
const groupLinks = (groups: ShopGroup[]) => groups.map(({ category, label }) => ({ href: `/shop?category=${category}`, label }));

const moreLinks = [
  { href: "/why-us", label: "Our story" },
  { href: "/blog", label: "Blog" },
];

const helpLinks = [
  { href: "/track", label: "Track an order" },
  { href: "/dry-fruit-calculator", label: "How much do you need?" },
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

/** `greeting` is the line of a running festival, or the line of the owner. `groups` are those with something to buy. */
export function Header({ greeting, groups }: { greeting: string | null; groups: ShopGroup[] }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { items, setIsOpen } = useCart();
  const { free, cod } = useDeliveryTexts();
  const { user, openAuth, logout } = useAuth();
  const festival = useFestival();
  const dress = useDress();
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
      <p className={cn("bg-deodar px-4 py-2 text-center text-xs text-cream festival:bg-(--festival-strip) sm:text-sm print:hidden", festival && "font-medium max-sm:text-sm")}>
        {greeting ? (
          <>
            {festival ? <span aria-hidden="true" className="festival-mark -my-1 mr-2 size-6 align-middle sm:size-7" /> : <span aria-hidden="true" className="mr-2 text-gold">✦</span>}
            {greeting}
            {festival ? <span aria-hidden="true" className="festival-mark -my-1 mx-2 size-6 align-middle max-[22rem]:hidden sm:size-7" /> : <span aria-hidden="true" className="mx-2 text-gold max-sm:hidden">✦</span>}
            <span className="hidden sm:inline">{free}</span>
          </>
        ) : (
          <>{free}{cod && <span className="hidden sm:inline"> · {cod}</span>}</>
        )}
      </p>

      <header className="sticky top-0 z-40 border-b border-border bg-background print:hidden">
        <Container className="flex h-16 items-center gap-2 lg:h-[4.5rem]">
          <Link href="/" prefetch={pathname === "/" ? false : null} aria-label="ValleyNuts home" className="relative shrink-0 rounded-lg">
            <Logo />
            <span aria-hidden="true" className="festival-mark absolute -left-2 -top-1.5 size-6 -rotate-12" />
          </Link>

          <nav aria-label="Shop" className="ml-5 hidden min-w-0 flex-1 items-center xl:ml-10 lg:flex">
            <ShopMenu groups={groups} className={navLink} />
            {[...groupLinks(groups), gifts, ...moreLinks].map((link) => (
              <NavLink key={link.href} {...link} pathname={pathname} />
            ))}
          </nav>

          <div className="ml-auto flex items-center">
            <button type="button" data-count="search" className={cn(iconButton, "xl:mr-2 xl:flex xl:w-48 xl:items-center xl:gap-2.5 xl:border xl:border-walnut/25 xl:px-3 xl:text-[0.9375rem] xl:text-muted-foreground xl:hover:border-walnut/60 xl:hover:bg-transparent")} aria-label="Search" onClick={() => setSearchOpen(true)}>
              <Search className="size-5 xl:size-4.5" /><span aria-hidden="true" className="hidden xl:inline">Search the shop</span>
            </button>
            {user ? (
              <Link href="/account" className={cn(iconButton, "hidden lg:grid")} aria-label="Your account">
                <span className="grid size-8 place-items-center rounded-full bg-walnut text-sm font-semibold text-white">
                  {(user.displayName?.[0] ?? "U").toUpperCase()}
                </span>
              </Link>
            ) : (
              <button type="button" data-count="account" className={cn(iconButton, "hidden lg:grid")} aria-label="Sign in" onClick={openAuth}>
                <User className="size-5" />
              </button>
            )}
            <button
              type="button"
              data-cart
              data-count="cart"
              className={iconButton}
              aria-label={pieces ? `Cart, ${pieces} ${pieces === 1 ? "item" : "items"}` : "Cart"}
              onClick={() => setIsOpen(true)}
            >
              <ShoppingBag className="size-5" />
              {pieces > 0 && (
                <span key={pieces} className="pop absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-terracotta px-1 text-[0.6875rem] font-bold tabular-nums text-white">
                  {pieces > 99 ? "99+" : pieces}
                </span>
              )}
            </button>

            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger render={<button type="button" className={cn(iconButton, "-mr-2 lg:hidden")} aria-label="Menu" />}>
                <Menu className="size-6" />
              </SheetTrigger>
              <SheetContent {...dress} side="right" className="gap-0 overflow-y-auto overscroll-contain bg-background data-[side=right]:w-full data-[side=right]:sm:max-w-sm [&>[data-slot=sheet-close]:not(:hover)]:text-(--festival-ink)">
                <div className="festive shrink-0 festival:bg-sand">
                  <div className="flex h-16 items-center px-4"><SheetTitle className="sr-only">Menu</SheetTitle><Logo /></div>
                  <div aria-hidden="true" className="garland" />
                </div>
                <MenuLinks title="Shop" links={[{ href: "/shop", label: "Everything", picture: undefined }, ...groups.map(({ category, label, picture }) => ({ href: `/shop?category=${category}`, label, picture })), { ...gifts, picture: "/products/gift-box.jpg" }]} withPictures />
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
                    <Button variant="cta" size="xl" className="w-full" data-count="account" onClick={() => { setMenuOpen(false); openAuth(); }}><User /> Sign in</Button>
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

/** The line under a word grows from the left. It stays under the page that is open. */
const navLink =
  "relative flex h-11 items-center whitespace-nowrap rounded-lg px-2.5 text-[0.9375rem] font-medium text-walnut xl:px-3 after:absolute after:inset-x-2.5 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-terracotta after:transition-transform after:duration-250 after:ease-out hover:after:scale-x-100 aria-[current=page]:after:scale-x-100 xl:after:inset-x-3";

function NavLink({ href, label, pathname }: { href: string; label: string; pathname: string }) {
  // The groups are filters of one page, so only whole pages are marked as current.
  const current = !href.includes("?") && (pathname === href || pathname.startsWith(`${href}/`));
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={navLink}
    >
      {label}
    </Link>
  );
}

function MenuLinks({ title, links, withPictures }: { title: string; links: { href: string; label: string; picture?: string }[]; withPictures?: boolean }) {
  return (
    <nav aria-label={title} className="border-t border-border px-4 py-3">
      <p className="pb-1 pt-1 text-sm font-semibold text-muted-foreground">{title}</p>
      <ul>
        {links.map(({ href, label, picture }, index) => (
          <li key={href} className={cn(withPictures && "rise")} style={{ animationDelay: `${60 + index * 45}ms` }}>
            <SheetClose nativeButton={false} render={<Link href={href} className={cn("flex items-center gap-4 text-walnut", withPictures ? "h-17 font-heading text-[1.375rem]" : "h-12 text-lg")} />}>
              {withPictures && (
                <span className="relative grid size-13 shrink-0 place-items-center overflow-hidden rounded-lg bg-sand">
                  {picture ? <Image src={picture} alt="" fill sizes="52px" className="object-cover" /> : <ShoppingBag className="size-6 text-terracotta" strokeWidth={1.5} />}
                </span>
              )}
              {label}
              <ChevronRight className="ml-auto size-4 text-earth" />
            </SheetClose>
          </li>
        ))}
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
  const style = "relative flex h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-colors duration-200 before:absolute before:-top-px before:h-0.5 before:w-10 before:scale-x-0 before:bg-terracotta before:transition-transform before:duration-250 active:text-walnut aria-[current=page]:text-terracotta aria-[current=page]:before:scale-x-100";
  const Gift = groupIcons["gift-boxes"];
  const at = (href: string) => (pathname === href ? "page" as const : undefined);
  return (
    <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-background pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden [@media(max-height:30rem)]:hidden">
      <Link href="/" prefetch={pathname === "/" ? false : null} className={style} aria-current={at("/")}><HomeIcon /> Home</Link>
      <Link href="/shop" className={style} aria-current={at("/shop")}><Search className="size-5" /> Shop</Link>
      <Link href="/gifting" className={style} aria-current={at("/gifting")}><Gift className="size-5" /> Gifts</Link>
      <button type="button" data-count="cart" className={style} onClick={() => setIsOpen(true)}>
        <span data-cart className="relative">
          <ShoppingBag className="size-5" />
          {pieces > 0 && <span key={pieces} className="pop absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-terracotta px-1 text-[0.6875rem] font-bold leading-none text-white">{pieces > 99 ? "99+" : pieces}</span>}
        </span>
        Cart
      </button>
      {user ? (
        <Link href="/account" className={style} aria-current={at("/account")}><User className="size-5" /> Account</Link>
      ) : (
        <button type="button" data-count="account" className={style} onClick={openAuth}><User className="size-5" /> Sign in</button>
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
