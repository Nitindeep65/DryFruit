"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, ShoppingBag, Menu, X, User, ChevronRight,
  LogOut, Edit3, Check, Package, HelpCircle, Settings,
  ChevronDown, Sparkles, Truck, MapPin, ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth-context";

const shopCategories = [
  { href: "/shop?category=nuts",         label: "Nuts",         emoji: "🥜", desc: "Almonds, Cashews, Walnuts", color: "bg-amber-50 border-amber-100" },
  { href: "/shop?category=dried-fruits", label: "Dried Fruits", emoji: "🍇", desc: "Raisins, Figs, Apricots",   color: "bg-purple-50 border-purple-100" },
  { href: "/shop?category=seeds",        label: "Seeds",        emoji: "🌱", desc: "Chia, Pumpkin, Sunflower",  color: "bg-green-50 border-green-100" },
  { href: "/shop?category=gift-boxes",   label: "Gift Boxes",   emoji: "🎁", desc: "Premium gifting sets",      color: "bg-rose-50 border-rose-100" },
];

const navLinks = [
  { href: "/shop",      label: "Shop",        hasDropdown: true },
  { href: "/gifting",   label: "Gifting" },
  { href: "/nutrition", label: "Nutrition" },
  { href: "/why-us",    label: "Our Story" },
  { href: "/track",     label: "Track Order" },
];

export function Header() {
  const [searchOpen, setSearchOpen]       = useState(false);
  const [mobileOpen, setMobileOpen]       = useState(false);
  const [profileOpen, setProfileOpen]     = useState(false);
  const [shopOpen, setShopOpen]           = useState(false);
  const [editMode, setEditMode]           = useState(false);
  const [firstName, setFirstName]         = useState("");
  const [lastName, setLastName]           = useState("");
  const [email, setEmail]                 = useState("");
  const [saving, setSaving]               = useState(false);
  const [scrolled, setScrolled]           = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef  = useRef<HTMLInputElement>(null);
  const pathname   = usePathname();
  const { items, setIsOpen } = useCart();
  const { user, openAuth, logout, updateUserProfile } = useAuth();
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const isGoogleUser = user?.providerData?.[0]?.providerId === "google.com";
  const isPhoneUser  = user?.providerData?.[0]?.providerId === "phone";

  // Scroll detection
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Auto-focus search
  useEffect(() => { if (searchOpen) setTimeout(() => searchRef.current?.focus(), 80); }, [searchOpen]);

  // Profile data sync
  useEffect(() => {
    if (profileOpen && user) {
      const parts = (user.displayName ?? "").split(" ");
      setFirstName(parts[0] ?? "");
      setLastName(parts.slice(1).join(" ") ?? "");
      setEmail(user.email ?? "");
    }
  }, [profileOpen, user]);

  // Click-outside close
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false); setEditMode(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await updateUserProfile({ firstName, lastName, email });
    setSaving(false); setEditMode(false);
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      {/* ── Announcement bar ── */}
      <div className="w-full bg-walnut text-white text-[11px] font-medium py-2 text-center flex items-center justify-center gap-3 overflow-hidden">
        <Truck className="h-3 w-3 text-terracotta shrink-0" />
        <span>Free shipping on orders above ₹499 · Lab-tested every batch · FSSAI Certified</span>
        <Sparkles className="h-3 w-3 text-gold shrink-0" />
      </div>

      {/* ── Main header ── */}
      <header className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-xl shadow-lg shadow-black/5 border-b border-black/6"
          : "bg-white/90 backdrop-blur-md border-b border-black/5"
      }`}>
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-4">

            {/* ── Logo ── */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <motion.div
                className="h-9 w-9 rounded-xl overflow-hidden shadow-md"
                whileHover={{ scale: 1.08, rotate: -3 }}
                transition={{ duration: 0.2 }}
              >
                <Image src="/logo.png" alt="ValleyNuts" width={36} height={36} className="w-full h-full object-cover" />
              </motion.div>
              <div className="flex flex-col leading-none">
                <span className="text-[15px] sm:text-[17px] font-black text-walnut tracking-tight">
                  Valley<span className="text-terracotta">Nuts</span>
                </span>
                <span className="text-[8px] sm:text-[9px] text-muted-foreground font-medium tracking-widest uppercase">Kashmir · Pure · Direct</span>
              </div>
            </Link>

            {/* ── Desktop Nav ── */}
            <nav className="hidden lg:flex items-center gap-1 flex-1 justify-center">
              {/* Shop with mega menu */}
              <div
                className="relative"
                onMouseEnter={() => setShopOpen(true)}
                onMouseLeave={() => setShopOpen(false)}
              >
                <button className={`flex items-center gap-1 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  isActive("/shop")
                    ? "bg-terracotta/10 text-terracotta"
                    : "text-walnut/60 hover:text-walnut hover:bg-black/5"
                }`}>
                  Shop
                  <motion.span animate={{ rotate: shopOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                  </motion.span>
                </button>

                <AnimatePresence>
                  {shopOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.18 }}
                      className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[440px] bg-white rounded-2xl shadow-2xl border border-earth/10 z-50 overflow-hidden"
                    >
                      <div className="p-3 border-b border-earth/8 bg-gradient-to-r from-cream to-white">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-2">Shop by Category</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2 p-3">
                        {shopCategories.map(cat => (
                          <Link key={cat.href} href={cat.href} onClick={() => setShopOpen(false)}
                            className={`flex items-center gap-3 p-3.5 rounded-xl border ${cat.color} hover:opacity-80 transition-opacity group`}>
                            <span className="text-2xl shrink-0">{cat.emoji}</span>
                            <div>
                              <p className="text-sm font-bold text-walnut group-hover:text-terracotta transition-colors">{cat.label}</p>
                              <p className="text-[11px] text-muted-foreground">{cat.desc}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                      <div className="p-3 pt-0">
                        <Link href="/shop" onClick={() => setShopOpen(false)}
                          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-walnut text-white text-sm font-semibold hover:bg-walnut/90 transition-colors">
                          Browse All Products <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Other links */}
              {navLinks.filter(l => !l.hasDropdown).map(link => (
                <Link key={link.href} href={link.href}
                  className={`relative px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    isActive(link.href)
                      ? "bg-terracotta/10 text-terracotta"
                      : "text-walnut/60 hover:text-walnut hover:bg-black/5"
                  }`}>
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* ── Actions ── */}
            <div className="flex items-center gap-1 shrink-0">
              {/* Search button */}
              <motion.button
                onClick={() => setSearchOpen(v => !v)}
                className="hidden md:flex h-9 w-9 items-center justify-center rounded-full text-walnut/50 hover:text-walnut hover:bg-black/6 transition-colors"
                whileTap={{ scale: 0.9 }}
              >
                <Search className="h-[18px] w-[18px]" />
              </motion.button>

              {/* Auth */}
              {user ? (
                <div className="hidden md:block relative" ref={profileRef}>
                  <motion.button
                    onClick={() => setProfileOpen(v => !v)}
                    className={`h-9 w-9 rounded-full border-2 overflow-hidden flex items-center justify-center transition-all ${
                      profileOpen ? "border-terracotta shadow-md shadow-terracotta/20" : "border-walnut/15 hover:border-terracotta/50"
                    }`}
                    whileTap={{ scale: 0.92 }}
                  >
                    {isGoogleUser && user.photoURL ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.photoURL} alt="avatar" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-sm font-black text-walnut bg-terracotta/10 w-full h-full flex items-center justify-center">
                        {(user.displayName?.[0] ?? user.phoneNumber?.[3] ?? "U").toUpperCase()}
                      </span>
                    )}
                  </motion.button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.18 }}
                        className="absolute right-0 top-11 w-72 bg-white rounded-2xl shadow-2xl border border-earth/10 z-50 overflow-hidden"
                      >
                        {/* Profile header */}
                        <div className="bg-gradient-to-br from-walnut to-earth px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-11 w-11 rounded-full border-2 border-white/30 overflow-hidden flex items-center justify-center bg-white/20 shrink-0">
                              {isGoogleUser && user.photoURL ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={user.photoURL} alt="avatar" className="h-full w-full object-cover" />
                              ) : (
                                <span className="text-base font-black text-white">
                                  {(user.displayName?.[0] ?? user.phoneNumber?.[3] ?? "U").toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-white truncate">{user.displayName ?? user.phoneNumber}</p>
                              {user.email && <p className="text-[11px] text-white/60 truncate">{user.email}</p>}
                              <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-semibold text-white/80 bg-white/15 px-2 py-0.5 rounded-full">
                                <Sparkles className="h-2.5 w-2.5" /> ValleyNuts Member
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Menu items */}
                        <div className="py-1.5">
                          {([
                            { href: "/account",              icon: User,       label: "My Profile" },
                            { href: "/account?tab=orders",   icon: Package,    label: "My Orders" },
                            { href: "/track",                icon: MapPin,     label: "Track Order" },
                            { href: "/account?tab=settings", icon: Settings,   label: "Settings" },
                            { href: "/account?tab=help",     icon: HelpCircle, label: "Help & Support" },
                          ] as const).map(item => (
                            <Link key={item.href} href={item.href} onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-walnut hover:bg-muted/60 transition-colors group">
                              <div className="h-7 w-7 rounded-lg bg-muted/80 flex items-center justify-center shrink-0 group-hover:bg-terracotta/10 transition-colors">
                                <item.icon className="h-3.5 w-3.5 text-muted-foreground group-hover:text-terracotta transition-colors" />
                              </div>
                              <span className="font-medium">{item.label}</span>
                              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                            </Link>
                          ))}
                        </div>

                        {isPhoneUser && (
                          <div className="px-4 py-3 border-t border-earth/8">
                            {!editMode ? (
                              <button onClick={() => setEditMode(true)}
                                className="flex items-center gap-2 text-xs text-terracotta hover:text-terracotta/80 font-semibold">
                                <Edit3 className="h-3.5 w-3.5" />
                                {user.displayName ? "Edit name & email" : "Add your name & email"}
                              </button>
                            ) : (
                              <div className="space-y-2">
                                <div className="flex gap-2">
                                  <Input value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="First" className="h-8 text-xs" />
                                  <Input value={lastName}  onChange={e => setLastName(e.target.value)}  placeholder="Last"  className="h-8 text-xs" />
                                </div>
                                <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" type="email" className="h-8 text-xs" />
                                <div className="flex gap-2">
                                  <Button onClick={handleSave} disabled={saving} className="flex-1 h-7 text-xs bg-terracotta hover:bg-terracotta/90 rounded-lg gap-1">
                                    <Check className="h-3 w-3" />{saving ? "Saving…" : "Save"}
                                  </Button>
                                  <Button variant="outline" onClick={() => setEditMode(false)} className="flex-1 h-7 text-xs rounded-lg">Cancel</Button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        <Separator />
                        <button onClick={() => { logout(); setProfileOpen(false); }}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-muted-foreground hover:text-red-500 hover:bg-red-50/80 transition-colors">
                          <div className="h-7 w-7 rounded-lg bg-muted/80 flex items-center justify-center shrink-0">
                            <LogOut className="h-3.5 w-3.5" />
                          </div>
                          Sign out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <motion.button onClick={openAuth} whileTap={{ scale: 0.95 }}
                  className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border border-walnut/15 text-walnut/70 hover:text-walnut hover:border-walnut/30 hover:bg-black/4 transition-all">
                  <User className="h-4 w-4" /> Sign In
                </motion.button>
              )}

              {/* Cart */}
              <motion.button
                onClick={() => setIsOpen(true)}
                className="relative flex h-9 w-9 items-center justify-center rounded-full text-walnut/60 hover:text-walnut hover:bg-black/6 transition-colors ml-1"
                whileTap={{ scale: 0.9 }}
              >
                <ShoppingBag className="h-[18px] w-[18px]" />
                <AnimatePresence>
                  {totalItems > 0 && (
                    <motion.span
                      initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                      className="absolute -top-0.5 -right-0.5 h-[18px] w-[18px] flex items-center justify-center rounded-full bg-terracotta text-white text-[10px] font-black shadow-sm"
                    >
                      {totalItems > 9 ? "9+" : totalItems}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* Mobile menu */}
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <motion.div whileTap={{ scale: 0.9 }}
                    className="lg:hidden h-9 w-9 rounded-full inline-flex items-center justify-center text-walnut/60 hover:text-walnut hover:bg-black/6 transition-colors ml-1 cursor-pointer">
                    <Menu className="h-5 w-5" />
                  </motion.div>
                </SheetTrigger>

                <SheetContent side="right" className="w-full sm:w-96 bg-white p-0 [&>button:last-of-type]:hidden">
                  <div className="flex flex-col h-full">
                    {/* Mobile header */}
                    <div className="flex items-center justify-between px-5 py-4 border-b border-black/6">
                      <Link href="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
                        <div className="h-8 w-8 rounded-xl overflow-hidden shadow-sm">
                          <Image src="/logo.png" alt="ValleyNuts" width={32} height={32} className="w-full h-full object-cover" />
                        </div>
                        <span className="text-base font-black text-walnut">Valley<span className="text-terracotta">Nuts</span></span>
                      </Link>
                      <button onClick={() => setMobileOpen(false)}
                        className="h-8 w-8 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors">
                        <X className="h-4 w-4 text-walnut" />
                      </button>
                    </div>

                    {/* Search */}
                    <div className="px-5 py-3 border-b border-black/5">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search products…" className="pl-10 h-10 bg-muted/60 border-0 rounded-xl" />
                      </div>
                    </div>

                    {/* Category grid */}
                    <div className="px-5 py-4 border-b border-black/5">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-3">Shop by Category</p>
                      <div className="grid grid-cols-4 gap-2">
                        {shopCategories.map(cat => (
                          <Link key={cat.href} href={cat.href} onClick={() => setMobileOpen(false)}
                            className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border ${cat.color} hover:opacity-75 transition-opacity`}>
                            <span className="text-xl">{cat.emoji}</span>
                            <span className="text-[10px] font-semibold text-walnut text-center leading-tight">{cat.label}</span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Nav links */}
                    <nav className="flex-1 overflow-auto px-5 py-4">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-3">Menu</p>
                      <div className="space-y-1">
                        {[{ href: "/", label: "Home" }, ...navLinks].map(link => {
                          const active = isActive(link.href);
                          return (
                            <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}
                              className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                                active ? "bg-walnut text-white shadow-md shadow-walnut/20" : "text-walnut hover:bg-muted"
                              }`}>
                              {link.label}
                              <ChevronRight className={`h-4 w-4 ${active ? "opacity-80" : "opacity-30"}`} />
                            </Link>
                          );
                        })}
                      </div>
                    </nav>

                    {/* Profile / Sign-in */}
                    <div className="px-5 py-4 border-t border-black/6 bg-muted/30">
                      {user ? (
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-walnut/5 to-earth/5 rounded-xl border border-walnut/10">
                            <div className="h-10 w-10 rounded-full border-2 border-terracotta/30 overflow-hidden flex items-center justify-center bg-terracotta/10 shrink-0">
                              {isGoogleUser && user.photoURL
                                ? <img src={user.photoURL} alt="avatar" className="h-full w-full object-cover" />
                                : <span className="text-sm font-black text-terracotta">{(user.displayName?.[0] ?? user.phoneNumber?.[3] ?? "U").toUpperCase()}</span>
                              }
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-walnut truncate">{user.displayName ?? user.phoneNumber ?? "Account"}</p>
                              {user.email && <p className="text-xs text-muted-foreground truncate">{user.email}</p>}
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {([
                              { href: "/account",            icon: User,    label: "Profile" },
                              { href: "/account?tab=orders", icon: Package, label: "Orders" },
                              { href: "/track",              icon: MapPin,  label: "Track" },
                            ] as const).map(item => (
                              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}
                                className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white border border-earth/10 hover:border-terracotta/30 hover:bg-terracotta/5 transition-all">
                                <item.icon className="h-4 w-4 text-terracotta" />
                                <span className="text-[11px] font-semibold text-walnut">{item.label}</span>
                              </Link>
                            ))}
                          </div>
                          <button onClick={() => { logout(); setMobileOpen(false); }}
                            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-earth/15 text-sm text-muted-foreground hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all">
                            <LogOut className="h-4 w-4" /> Sign out
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => { openAuth(); setMobileOpen(false); }}
                          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-walnut text-white text-sm font-bold hover:bg-walnut/90 transition-colors shadow-md shadow-walnut/20">
                          <User className="h-4 w-4" /> Sign In to Your Account
                        </button>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {/* ── Search bar ── */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden border-t border-black/5"
              >
                <div className="py-3">
                  <div className="relative max-w-2xl mx-auto">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      ref={searchRef}
                      type="text"
                      placeholder="Search almonds, walnuts, gift boxes…"
                      className="w-full pl-11 pr-12 h-11 rounded-xl bg-muted/60 border-0 text-sm focus-visible:ring-terracotta/30"
                    />
                    <button
                      onClick={() => setSearchOpen(false)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-7 w-7 flex items-center justify-center rounded-full hover:bg-black/8 transition-colors"
                    >
                      <X className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>
    </>
  );
}
