"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useRef, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import {
  Search, ShoppingBag, Menu, X, User, ChevronRight,
  LogOut, Edit3, Check, Package, HelpCircle, Settings,
  ChevronDown, Sparkles, Truck, MapPin, ArrowRight,
  Star, Gift, Zap, Shield, Leaf, Award, Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth-context";

const shopCategories = [
  { href: "/shop?category=nuts",         label: "Nuts",         emoji: "🥜", desc: "Almonds, Cashews, Walnuts",  color: "from-amber-50 to-orange-50 border-amber-100",  dot: "bg-amber-400" },
  { href: "/shop?category=dried-fruits", label: "Dried Fruits", emoji: "🍇", desc: "Raisins, Figs, Apricots",    color: "from-purple-50 to-violet-50 border-purple-100", dot: "bg-purple-400" },
  { href: "/shop?category=seeds",        label: "Seeds",        emoji: "🌱", desc: "Chia, Pumpkin, Sunflower",   color: "from-green-50 to-emerald-50 border-green-100",  dot: "bg-green-400" },
  { href: "/shop?category=gift-boxes",   label: "Gift Boxes",   emoji: "🎁", desc: "Premium gifting sets",       color: "from-rose-50 to-pink-50 border-rose-100",       dot: "bg-rose-400" },
];

const featuredProducts = [
  { name: "Mamra Almonds", weight: "250g", price: "₹899", emoji: "🥜", badge: "Bestseller" },
  { name: "Kashmiri Saffron", weight: "1g", price: "₹499", emoji: "🌸", badge: "Pure" },
];

const navLinks = [
  { href: "/shop",      label: "Shop",       hasDropdown: true },
  { href: "/gifting",   label: "Gifting" },
  { href: "/nutrition", label: "Nutrition" },
  { href: "/why-us",    label: "Our Story" },
  { href: "/track",     label: "Track Order" },
];

const announcementMessages = [
  { icon: Truck,   text: "Free shipping ₹499+ · 3–5 day delivery · Pan-India shipping" },
  { icon: Tag,     text: "Get 10% off on orders ₹999+ with code VALLEY10 🏷️" },
  { icon: Shield,  text: "Lab tested every batch · FSSAI Certified · 100% Natural" },
  { icon: Star,    text: "4.8★ Rating · 50K+ customers served · Mountain sourced" },
];

const searchSuggestions = [
  "almonds", "walnuts", "gi box", "sugar-free", "gift", "saffron", "honey", "apricots"
];

export function Header() {
  const [searchOpen, setSearchOpen]   = useState(false);
  const [mobileOpen, setMobileOpen]   = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [shopOpen, setShopOpen]       = useState(false);
  const [editMode, setEditMode]       = useState(false);
  const [firstName, setFirstName]     = useState("");
  const [lastName, setLastName]       = useState("");
  const [email, setEmail]             = useState("");
  const [saving, setSaving]           = useState(false);
  const [scrolled, setScrolled]       = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [annIdx, setAnnIdx]           = useState(0);

  const profileRef  = useRef<HTMLDivElement>(null);
  const searchRef   = useRef<HTMLInputElement>(null);
  const shopTimeoutRef = useRef<ReturnType<typeof setTimeout>>(null);
  const pathname    = usePathname();
  const { items, setIsOpen } = useCart();
  const { user, openAuth, logout, updateUserProfile } = useAuth();
  const totalItems  = items.reduce((s, i) => s + i.quantity, 0);
  const isGoogleUser = user?.providerData?.[0]?.providerId === "google.com";
  const isPhoneUser  = user?.providerData?.[0]?.providerId === "phone";

  // Cart bounce spring
  const cartScale = useSpring(1, { stiffness: 500, damping: 15 });

  // Scroll detection
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Auto-cycle announcement
  useEffect(() => {
    const t = setInterval(() => setAnnIdx(i => (i + 1) % announcementMessages.length), 3200);
    return () => clearInterval(t);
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

  // Cart bounce on item add
  useEffect(() => {
    if (totalItems > 0) {
      cartScale.set(1.35);
      setTimeout(() => cartScale.set(1), 350);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalItems]);

  const handleSave = async () => {
    setSaving(true);
    await updateUserProfile({ firstName, lastName, email });
    setSaving(false); setEditMode(false);
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const openShop  = useCallback(() => { if (shopTimeoutRef.current) clearTimeout(shopTimeoutRef.current); setShopOpen(true);  }, []);
  const closeShop = useCallback(() => { shopTimeoutRef.current = setTimeout(() => setShopOpen(false), 120); }, []);

  const currentAnn = announcementMessages[annIdx];

  return (
    <>
      {/* ── Announcement bar ── */}
      <div className="w-full bg-walnut text-white overflow-hidden relative print:hidden" style={{ height: 34 }}>
        {/* Subtle shimmer */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.04) 50%, transparent 60%)" }}
          animate={{ x: ["-100%", "200%"] }}
          transition={{ duration: 5, repeat: Infinity, ease: "linear", repeatDelay: 4 }}
        />
        <div className="h-full flex items-center justify-center gap-2.5">
          <AnimatePresence mode="wait">
            <motion.div
              key={annIdx}
              className="flex items-center gap-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
            >
              <currentAnn.icon className="h-3 w-3 text-terracotta shrink-0" />
              <span className="text-[11px] font-medium">{currentAnn.text}</span>
            </motion.div>
          </AnimatePresence>

          {/* Dot indicators */}
          <div className="flex items-center gap-1 ml-3">
            {announcementMessages.map((_, i) => (
              <button
                key={i}
                onClick={() => setAnnIdx(i)}
                className={`rounded-full transition-all duration-300 ${i === annIdx ? "w-4 h-1 bg-terracotta" : "w-1 h-1 bg-white/25 hover:bg-white/45"}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ── Main header ── */}
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-500 print:hidden ${
          scrolled
            ? "bg-white/96 backdrop-blur-2xl shadow-[0_2px_40px_-8px_rgba(0,0,0,0.12)] border-b border-black/[0.06]"
            : "bg-white/85 backdrop-blur-xl border-b border-black/[0.04]"
        }`}
      >
        {/* Top accent line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-terracotta/40 to-transparent pointer-events-none" />

        <div className="container mx-auto px-4 sm:px-6">
          <div className={`flex items-center justify-between gap-4 transition-all duration-300 ${scrolled ? "h-[58px]" : "h-16"}`}>

            {/* ── Logo ── */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <motion.div
                className="relative"
                whileHover={{ scale: 1.06 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
              >
                {/* Glow ring */}
                <motion.div
                  className="absolute inset-0 rounded-xl bg-terracotta/20 blur-md"
                  animate={{ opacity: [0.4, 0.8, 0.4], scale: [0.9, 1.1, 0.9] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                />
                <div className="relative h-9 w-9 rounded-xl overflow-hidden shadow-lg shadow-walnut/15 border border-white/50">
                  <Image src="/logo.png" alt="ValleyNuts" width={36} height={36} className="w-full h-full object-cover" />
                </div>
              </motion.div>
              <div className="flex flex-col leading-none">
                <span className="text-[15px] sm:text-[17px] font-black tracking-tight">
                  <span className="text-walnut">Valley</span>
                  <span className="text-terracotta">Nuts</span>
                </span>
                <span className="text-[8px] sm:text-[9px] text-muted-foreground font-semibold tracking-[0.18em] uppercase mt-0.5">
                  Kashmir · Pure · Direct
                </span>
              </div>
            </Link>

            {/* ── Desktop Nav ── */}
            <nav className="hidden lg:flex items-center gap-0.5 flex-1 justify-center">
              {/* Shop with mega menu */}
              <div
                className="relative"
                onMouseEnter={openShop}
                onMouseLeave={closeShop}
              >
                <button
                  className={`relative flex items-center gap-1 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                    isActive("/shop")
                      ? "text-terracotta"
                      : "text-walnut/65 hover:text-walnut"
                  }`}
                >
                  {isActive("/shop") && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 bg-terracotta/10 rounded-full"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">Shop</span>
                  <motion.span
                    className="relative z-10"
                    animate={{ rotate: shopOpen ? 180 : 0 }}
                    transition={{ duration: 0.22 }}
                  >
                    <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                  </motion.span>
                </button>

                <AnimatePresence>
                  {shopOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.2, ease: [0.34, 1.2, 0.64, 1] }}
                      className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[520px] bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl shadow-black/12 border border-earth/10 z-50 overflow-hidden"
                      onMouseEnter={openShop}
                      onMouseLeave={closeShop}
                    >
                      {/* Mega menu header */}
                      <div className="px-5 pt-5 pb-3 bg-gradient-to-br from-walnut/[0.03] to-terracotta/[0.03] border-b border-earth/8">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Shop by Category</p>
                            <p className="text-sm font-bold text-walnut mt-0.5">Browse our collection</p>
                          </div>
                          <Link href="/shop" onClick={() => setShopOpen(false)}
                            className="flex items-center gap-1.5 text-xs font-semibold text-terracotta hover:text-terracotta/80 transition-colors"
                          >
                            View all <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </div>

                      <div className="p-4 grid grid-cols-2 gap-2">
                        {shopCategories.map(cat => (
                          <Link key={cat.href} href={cat.href} onClick={() => setShopOpen(false)}
                            className={`group flex items-center gap-3 p-3.5 rounded-2xl border bg-gradient-to-br ${cat.color} hover:shadow-md hover:-translate-y-0.5 transition-all duration-200`}
                          >
                            <span className="text-2xl shrink-0 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-200">{cat.emoji}</span>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-walnut group-hover:text-terracotta transition-colors">{cat.label}</p>
                              <p className="text-[11px] text-muted-foreground truncate">{cat.desc}</p>
                            </div>
                            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-terracotta group-hover:translate-x-0.5 transition-all ml-auto shrink-0" />
                          </Link>
                        ))}
                      </div>

                      {/* Featured picks */}
                      <div className="px-4 pb-4 pt-1 border-t border-earth/8">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2.5">⚡ Popular Picks</p>
                        <div className="flex gap-2">
                          {featuredProducts.map(p => (
                            <Link key={p.name} href="/shop"
                              onClick={() => setShopOpen(false)}
                              className="flex-1 flex items-center gap-2.5 p-3 rounded-xl bg-muted/50 hover:bg-terracotta/5 border border-transparent hover:border-terracotta/20 transition-all group"
                            >
                              <span className="text-xl shrink-0">{p.emoji}</span>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-walnut truncate group-hover:text-terracotta transition-colors">{p.name}</p>
                                <p className="text-[10px] text-muted-foreground">{p.weight} · <span className="text-terracotta font-semibold">{p.price}</span></p>
                              </div>
                              <span className="ml-auto text-[9px] font-bold text-terracotta bg-terracotta/10 px-1.5 py-0.5 rounded-full shrink-0">{p.badge}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Other nav links */}
              {navLinks.filter(l => !l.hasDropdown).map(link => (
                <Link key={link.href} href={link.href}
                  className={`relative px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                    isActive(link.href)
                      ? "text-terracotta"
                      : "text-walnut/65 hover:text-walnut hover:bg-black/[0.04]"
                  }`}
                >
                  {isActive(link.href) && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 bg-terracotta/10 rounded-full"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              ))}
            </nav>

            {/* ── Actions ── */}
            <div className="flex items-center gap-1 shrink-0">

              {/* Search button */}
              <motion.button
                onClick={() => setSearchOpen(v => !v)}
                className={`flex h-9 w-9 items-center justify-center rounded-full transition-all ${
                  searchOpen ? "bg-terracotta/10 text-terracotta" : "text-walnut/50 hover:text-walnut hover:bg-black/[0.06]"
                }`}
                whileTap={{ scale: 0.9 }}
                whileHover={{ scale: 1.05 }}
              >
                <AnimatePresence mode="wait">
                  <motion.div key={searchOpen ? "x" : "s"} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.7, opacity: 0 }} transition={{ duration: 0.15 }}>
                    {searchOpen ? <X className="h-[17px] w-[17px]" /> : <Search className="h-[17px] w-[17px]" />}
                  </motion.div>
                </AnimatePresence>
              </motion.button>

              {/* Auth */}
              {user ? (
                <div className="hidden md:block relative" ref={profileRef}>
                  <motion.button
                    onClick={() => setProfileOpen(v => !v)}
                    className={`h-9 w-9 rounded-full border-2 overflow-hidden flex items-center justify-center transition-all ${
                      profileOpen ? "border-terracotta shadow-md shadow-terracotta/25" : "border-walnut/15 hover:border-terracotta/50"
                    }`}
                    whileTap={{ scale: 0.92 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    {isGoogleUser && user.photoURL ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.photoURL} alt="avatar" loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-sm font-black text-walnut bg-terracotta/10 w-full h-full flex items-center justify-center">
                        {(user.displayName?.[0] ?? user.phoneNumber?.[3] ?? "U").toUpperCase()}
                      </span>
                    )}
                  </motion.button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.2, ease: [0.34, 1.2, 0.64, 1] }}
                        className="absolute right-0 top-12 w-72 bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl shadow-black/12 border border-earth/10 z-50 overflow-hidden"
                      >
                        {/* Profile header */}
                        <div className="relative bg-gradient-to-br from-walnut to-earth/90 px-4 py-5 overflow-hidden">
                          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 80% 20%, rgba(255,255,255,0.3), transparent 60%)" }} />
                          <div className="relative flex items-center gap-3">
                            <div className="h-11 w-11 rounded-full border-2 border-white/30 overflow-hidden flex items-center justify-center bg-white/20 shrink-0">
                              {isGoogleUser && user.photoURL ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={user.photoURL} alt="avatar" loading="lazy" className="h-full w-full object-cover" />
                              ) : (
                                <span className="text-base font-black text-white">
                                  {(user.displayName?.[0] ?? user.phoneNumber?.[3] ?? "U").toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-white truncate">{user.displayName ?? user.phoneNumber}</p>
                              {user.email && <p className="text-[11px] text-white/60 truncate">{user.email}</p>}
                              <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-semibold text-amber-300 bg-white/12 px-2 py-0.5 rounded-full border border-white/10">
                                <Sparkles className="h-2.5 w-2.5" /> ValleyNuts Member
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Menu items */}
                        <div className="py-1.5">
                          {([
                            { href: "/account",              icon: User,       label: "My Profile",    sub: "View & edit details" },
                            { href: "/account?tab=orders",   icon: Package,    label: "My Orders",     sub: "Track & reorder" },
                            { href: "/track",                icon: MapPin,     label: "Track Order",   sub: "Live order status" },
                            { href: "/account?tab=settings", icon: Settings,   label: "Settings",      sub: "Preferences" },
                            { href: "/account?tab=help",     icon: HelpCircle, label: "Help & Support",sub: "We're here for you" },
                          ] as const).map(item => (
                            <Link key={item.href} href={item.href} onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 transition-colors group"
                            >
                              <div className="h-8 w-8 rounded-xl bg-muted/80 flex items-center justify-center shrink-0 group-hover:bg-terracotta/10 transition-colors">
                                <item.icon className="h-3.5 w-3.5 text-muted-foreground group-hover:text-terracotta transition-colors" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-walnut">{item.label}</p>
                                <p className="text-[10px] text-muted-foreground">{item.sub}</p>
                              </div>
                              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-terracotta group-hover:translate-x-0.5 transition-all" />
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
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-muted-foreground hover:text-red-500 hover:bg-red-50/80 transition-colors group"
                        >
                          <div className="h-8 w-8 rounded-xl bg-muted/80 flex items-center justify-center shrink-0 group-hover:bg-red-50 transition-colors">
                            <LogOut className="h-3.5 w-3.5 group-hover:text-red-500 transition-colors" />
                          </div>
                          Sign out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <motion.button onClick={openAuth} whileTap={{ scale: 0.95 }} whileHover={{ scale: 1.03 }}
                  className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border border-walnut/15 text-walnut/70 hover:text-walnut hover:border-walnut/30 hover:bg-black/[0.04] transition-all"
                >
                  <User className="h-4 w-4" /> Sign In
                </motion.button>
              )}

              {/* Cart */}
              <motion.button
                onClick={() => setIsOpen(true)}
                className="relative flex h-9 w-9 items-center justify-center rounded-full text-walnut/60 hover:text-walnut hover:bg-black/[0.06] transition-colors ml-1"
                whileTap={{ scale: 0.9 }}
                whileHover={{ scale: 1.05 }}
                style={{ scale: cartScale }}
              >
                <ShoppingBag className="h-[18px] w-[18px]" />
                <AnimatePresence>
                  {totalItems > 0 && (
                    <motion.span
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 20 }}
                      className="absolute -top-0.5 -right-0.5 h-[18px] w-[18px] flex items-center justify-center rounded-full bg-terracotta text-white text-[10px] font-black shadow-sm shadow-terracotta/50"
                    >
                      {totalItems > 9 ? "9+" : totalItems}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* Mobile menu */}
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <motion.div whileTap={{ scale: 0.9 }} whileHover={{ scale: 1.05 }}
                    className="lg:hidden h-9 w-9 rounded-full inline-flex items-center justify-center text-walnut/60 hover:text-walnut hover:bg-black/[0.06] transition-colors ml-1 cursor-pointer"
                  >
                    <AnimatePresence mode="wait">
                      <motion.div key={mobileOpen ? "x" : "m"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                      </motion.div>
                    </AnimatePresence>
                  </motion.div>
                </SheetTrigger>

                <SheetContent side="right" className="w-full sm:w-96 bg-white p-0 [&>button:last-of-type]:hidden overflow-y-auto">
                  <div className="flex flex-col h-full">
                    {/* Mobile header */}
                    <div className="flex items-center justify-between px-5 py-4 border-b border-black/[0.06] bg-white sticky top-0 z-10">
                      <Link href="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
                        <div className="h-8 w-8 rounded-xl overflow-hidden shadow-md">
                          <Image src="/logo.png" alt="ValleyNuts" width={32} height={32} className="w-full h-full object-cover" />
                        </div>
                        <span className="text-base font-black text-walnut">Valley<span className="text-terracotta">Nuts</span></span>
                      </Link>
                      <button onClick={() => setMobileOpen(false)}
                        className="h-8 w-8 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors"
                      >
                        <X className="h-4 w-4 text-walnut" />
                      </button>
                    </div>

                    {/* Search */}
                    <div className="px-5 py-3 border-b border-black/[0.05]">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search products…"
                          className="pl-10 h-10 bg-muted/60 border-0 rounded-xl focus-visible:ring-terracotta/30"
                          onKeyDown={e => {
                            if (e.key === "Enter") {
                              const val = (e.target as HTMLInputElement).value;
                              if (val.trim()) {
                                setMobileOpen(false);
                                window.location.href = `/shop?search=${encodeURIComponent(val)}`;
                              }
                            }
                          }}
                        />
                      </div>
                    </div>

                    {/* Category grid */}
                    <div className="px-5 py-4 border-b border-black/[0.05]">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-3">Shop by Category</p>
                      <div className="grid grid-cols-4 gap-2">
                        {shopCategories.map(cat => (
                          <Link key={cat.href} href={cat.href} onClick={() => setMobileOpen(false)}
                            className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border bg-gradient-to-br ${cat.color} hover:opacity-75 active:scale-95 transition-all`}
                          >
                            <span className="text-xl">{cat.emoji}</span>
                            <span className="text-[10px] font-semibold text-walnut text-center leading-tight">{cat.label}</span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Nav links */}
                    <nav className="flex-1 px-5 py-4">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-3">Menu</p>
                      <div className="space-y-1">
                        {[{ href: "/", label: "Home", emoji: "🏠" }, ...navLinks.map(l => ({ ...l, emoji: ["🛍️","🎁","🥗","📖","📦"][navLinks.indexOf(l)] }))].map(link => {
                          const active = isActive(link.href);
                          return (
                            <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}
                              className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                                active ? "bg-walnut text-white shadow-md shadow-walnut/20" : "text-walnut hover:bg-muted"
                              }`}
                            >
                              <span className="text-base">{link.emoji}</span>
                              {link.label}
                              <ChevronRight className={`h-4 w-4 ml-auto ${active ? "opacity-80" : "opacity-25"}`} />
                            </Link>
                          );
                        })}
                      </div>
                    </nav>

                    {/* Trust badges */}
                    <div className="px-5 py-3 border-t border-black/[0.06]">
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { icon: Shield, text: "Lab Tested" },
                          { icon: Truck,  text: "Free Ship." },
                          { icon: Leaf,   text: "100% Natural" },
                        ].map(({ icon: Icon, text }) => (
                          <div key={text} className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl bg-muted/50">
                            <Icon className="h-4 w-4 text-terracotta" />
                            <span className="text-[10px] font-semibold text-walnut/70 text-center">{text}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Profile / Sign-in */}
                    <div className="px-5 py-4 border-t border-black/[0.06] bg-muted/30">
                      {user ? (
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-walnut/5 to-earth/5 rounded-2xl border border-walnut/10">
                            <div className="h-10 w-10 rounded-full border-2 border-terracotta/30 overflow-hidden flex items-center justify-center bg-terracotta/10 shrink-0">
                              {isGoogleUser && user.photoURL
                                ? <img src={user.photoURL} alt="avatar" loading="lazy" className="h-full w-full object-cover" />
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
                                className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white border border-earth/10 hover:border-terracotta/30 hover:bg-terracotta/5 transition-all"
                              >
                                <item.icon className="h-4 w-4 text-terracotta" />
                                <span className="text-[11px] font-semibold text-walnut">{item.label}</span>
                              </Link>
                            ))}
                          </div>
                          <button onClick={() => { logout(); setMobileOpen(false); }}
                            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-earth/15 text-sm text-muted-foreground hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all"
                          >
                            <LogOut className="h-4 w-4" /> Sign out
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => { openAuth(); setMobileOpen(false); }}
                          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-walnut text-white text-sm font-bold hover:bg-walnut/90 transition-colors shadow-md shadow-walnut/20"
                        >
                          <User className="h-4 w-4" /> Sign In to Your Account
                        </button>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {/* ── Search overlay ── */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                className="overflow-hidden border-t border-black/[0.05]"
              >
                <div className="py-4">
                  <div className="relative max-w-2xl mx-auto">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      ref={searchRef}
                      type="text"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Search almonds, walnuts, gift boxes…"
                      className="w-full pl-11 pr-12 h-12 rounded-2xl bg-muted/60 border border-earth/20 text-sm focus-visible:ring-terracotta/30 focus-visible:border-terracotta/40"
                      onKeyDown={e => {
                        if (e.key === "Escape") setSearchOpen(false);
                        if (e.key === "Enter" && searchQuery.trim()) {
                          setSearchOpen(false);
                          window.location.href = `/shop?search=${encodeURIComponent(searchQuery)}`;
                        }
                      }}
                    />
                    <button
                      onClick={() => setSearchOpen(false)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-7 w-7 flex items-center justify-center rounded-full hover:bg-black/8 transition-colors"
                    >
                      <X className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </div>
                  {/* Suggestion chips */}
                  <div className="max-w-2xl mx-auto mt-3 flex flex-wrap gap-2">
                    {searchSuggestions.map(s => (
                      <button
                        key={s}
                        onClick={() => {
                          setSearchQuery(s);
                          setSearchOpen(false);
                          window.location.href = `/shop?search=${encodeURIComponent(s)}`;
                        }}
                        className="text-xs font-medium text-walnut/70 bg-muted/70 hover:bg-terracotta/10 hover:text-terracotta border border-transparent hover:border-terracotta/20 px-3 py-1.5 rounded-full transition-all"
                      >
                        {s}
                      </button>
                    ))}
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
