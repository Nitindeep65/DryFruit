"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  Search, ShoppingBag, Menu, X, Heart, User, ChevronRight,
  LogOut, Edit3, Check, Package, HelpCircle, Settings, ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth-context";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop", hasDropdown: true },
  { href: "/gifting", label: "Gifting" },
  { href: "/nutrition", label: "Nutrition" },
  { href: "/track", label: "Track Order" },
  { href: "/why-us", label: "Our Story" },
];

const shopCategories = [
  { href: "/shop?category=nuts",         label: "Nuts",         emoji: "🥜", desc: "Almonds, Cashews, Walnuts & more" },
  { href: "/shop?category=dried-fruits", label: "Dried Fruits", emoji: "🍇", desc: "Raisins, Figs, Apricots & more" },
  { href: "/shop?category=seeds",        label: "Seeds",        emoji: "🌱", desc: "Pumpkin, Chia, Sunflower & more" },
  { href: "/shop?category=gift-boxes",   label: "Gift Boxes",   emoji: "🎁", desc: "Curated premium gifting sets" },
];

export function Header() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { items, setIsOpen } = useCart();
  const { user, openAuth, logout, updateUserProfile } = useAuth();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const isGoogleUser = user?.providerData?.[0]?.providerId === "google.com";
  const isPhoneUser  = user?.providerData?.[0]?.providerId === "phone";

  useEffect(() => {
    if (profileOpen && user) {
      const parts = (user.displayName ?? "").split(" ");
      setFirstName(parts[0] ?? "");
      setLastName(parts.slice(1).join(" ") ?? "");
      setEmail(user.email ?? "");
    }
  }, [profileOpen, user]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
        setEditMode(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSaveProfile = async () => {
    setSaving(true);
    await updateUserProfile({ firstName, lastName, email });
    setSaving(false);
    setEditMode(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-black/8 shadow-sm">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex h-16 sm:h-[68px] items-center justify-between gap-6">

          {/* ── Logo ──────────────────────────────────────────── */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="h-9 w-9 rounded-xl overflow-hidden shadow-md group-hover:shadow-terracotta/40 group-hover:scale-105 transition-all duration-200">
              <Image src="/logo.png" alt="ValleyNuts" width={36} height={36} className="w-full h-full object-cover" />
            </div>
            <span className="text-xl font-bold text-walnut tracking-tight">
              ValleyNuts<span className="text-terracotta">.</span>
            </span>
          </Link>

          {/* ── Desktop Nav ───────────────────────────────────── */}
          <nav className="hidden lg:flex items-center gap-0.5 flex-1 justify-center">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              if (link.hasDropdown) {
                return (
                  <div key={link.href} className="relative group/shop">
                    <button className={`flex items-center gap-1 px-4 py-2 text-sm font-medium transition-colors relative ${
                      isActive ? "text-terracotta" : "text-walnut/70 hover:text-walnut"
                    }`}>
                      {link.label}
                      <ChevronDown className="h-3.5 w-3.5 opacity-60 group-hover/shop:rotate-180 transition-transform duration-200" />
                      {isActive && <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-terracotta rounded-full" />}
                    </button>

                    {/* Shop mega-dropdown */}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[420px] bg-white rounded-2xl shadow-2xl border border-earth/10 opacity-0 invisible group-hover/shop:opacity-100 group-hover/shop:visible transition-all duration-200 z-50 overflow-hidden">
                      <div className="p-4 border-b border-earth/8 bg-walnut/5">
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Shop by Category</p>
                      </div>
                      <div className="grid grid-cols-2 gap-1 p-3">
                        {shopCategories.map(cat => (
                          <Link key={cat.href} href={cat.href}
                            className="flex items-center gap-3 p-3 rounded-xl hover:bg-terracotta/6 group/cat transition-colors">
                            <span className="text-2xl shrink-0">{cat.emoji}</span>
                            <div>
                              <p className="text-sm font-bold text-walnut group-hover/cat:text-terracotta transition-colors">{cat.label}</p>
                              <p className="text-xs text-muted-foreground leading-snug">{cat.desc}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                      <div className="px-4 pb-4">
                        <Link href="/shop"
                          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-terracotta text-white text-sm font-semibold hover:bg-terracotta/90 transition-colors">
                          View All Products <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              }
              return (
                <Link key={link.href} href={link.href}
                  className={`relative px-4 py-2 text-sm font-medium transition-colors ${
                    isActive ? "text-terracotta" : "text-walnut/70 hover:text-walnut"
                  }`}>
                  {link.label}
                  {isActive && <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-terracotta rounded-full" />}
                </Link>
              );
            })}
          </nav>

          {/* ── Actions ───────────────────────────────────────── */}
          <div className="flex items-center gap-1 shrink-0">

            {/* Search */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="hidden md:flex h-9 w-9 items-center justify-center rounded-full text-walnut/50 hover:text-walnut hover:bg-black/5 transition-colors"
            >
              <Search className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </button>

            {/* Auth */}
            {user ? (
              <div className="hidden md:block relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen(v => !v)}
                  className="h-9 w-9 rounded-full border-2 border-walnut/20 overflow-hidden flex items-center justify-center bg-walnut/8 hover:border-terracotta hover:bg-terracotta/10 transition-all"
                >
                  {isGoogleUser && user.photoURL ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.photoURL} alt="avatar" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                  ) : (
                    <span className="text-sm font-bold text-walnut">
                      {(user.displayName?.[0] ?? user.phoneNumber?.[3] ?? "U").toUpperCase()}
                    </span>
                  )}
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-11 w-72 bg-white rounded-2xl shadow-2xl border border-earth/10 z-50 overflow-hidden">
                    <div className="px-4 pt-4 pb-3 bg-walnut/5 border-b border-earth/8">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-full border-2 border-terracotta/30 overflow-hidden flex items-center justify-center bg-terracotta/10 shrink-0">
                          {isGoogleUser && user.photoURL ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={user.photoURL} alt="avatar" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                          ) : (
                            <span className="text-base font-bold text-terracotta">
                              {(user.displayName?.[0] ?? user.phoneNumber?.[3] ?? "U").toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-walnut truncate">
                            {user.displayName ?? user.phoneNumber}
                          </p>
                          {user.email && <p className="text-xs text-muted-foreground truncate">{user.email}</p>}
                          {isPhoneUser && !user.email && <p className="text-xs text-muted-foreground">{user.phoneNumber}</p>}
                        </div>
                      </div>
                    </div>

                    <div className="py-1">
                      {([
                        { href: "/account",             icon: User,       label: "My Account" },
                        { href: "/account?tab=orders",  icon: Package,    label: "Orders" },
                        { href: "/account?tab=settings",icon: Settings,   label: "Account Settings" },
                        { href: "/account?tab=help",    icon: HelpCircle, label: "Help" },
                      ] as const).map(item => (
                        <Link key={item.href} href={item.href} onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-walnut hover:bg-muted/50 transition-colors">
                          <item.icon className="h-4 w-4 text-muted-foreground" />
                          {item.label}
                          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground ml-auto" />
                        </Link>
                      ))}
                    </div>

                    <Separator />

                    {isPhoneUser && (
                      <div className="px-4 py-3 border-b border-earth/8">
                        {!editMode ? (
                          <button onClick={() => setEditMode(true)}
                            className="flex items-center gap-2 text-xs text-terracotta hover:text-terracotta/80 font-medium transition-colors">
                            <Edit3 className="h-3.5 w-3.5" />
                            {user.displayName ? "Edit name & email" : "Add your name & email"}
                          </button>
                        ) : (
                          <div className="space-y-2">
                            <div className="flex gap-2">
                              <Input value={firstName} onChange={e => setFirstName(e.target.value)}
                                placeholder="First name" className="h-8 text-xs" />
                              <Input value={lastName} onChange={e => setLastName(e.target.value)}
                                placeholder="Last name" className="h-8 text-xs" />
                            </div>
                            <Input value={email} onChange={e => setEmail(e.target.value)}
                              placeholder="Email address" type="email" className="h-8 text-xs" />
                            <div className="flex gap-2">
                              <Button onClick={handleSaveProfile} disabled={saving}
                                className="flex-1 h-7 text-xs bg-terracotta hover:bg-terracotta/90 rounded-lg gap-1">
                                <Check className="h-3 w-3" /> {saving ? "Saving…" : "Save"}
                              </Button>
                              <Button variant="outline" onClick={() => setEditMode(false)}
                                className="flex-1 h-7 text-xs rounded-lg">Cancel</Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <button onClick={() => { logout(); setProfileOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors">
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={openAuth}
                className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-walnut/70 hover:text-walnut hover:bg-black/5 transition-colors">
                <User className="h-4 w-4" /> Sign In
              </button>
            )}

            {/* Cart */}
            <button
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-walnut/70 hover:text-walnut hover:bg-black/5 transition-colors ml-1"
              onClick={() => setIsOpen(true)}
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4.5 min-w-4.5 h-[18px] w-[18px] flex items-center justify-center rounded-full bg-terracotta text-white text-[10px] font-bold leading-none">
                  {totalItems > 9 ? "9+" : totalItems}
                </span>
              )}
            </button>

            {/* Mobile Menu */}
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger className="lg:hidden h-9 w-9 rounded-full inline-flex items-center justify-center text-walnut/70 hover:text-walnut hover:bg-black/5 transition-colors ml-1">
                <Menu className="h-5 w-5" />
              </SheetTrigger>

              <SheetContent side="right" className="w-full sm:w-96 bg-white p-0 [&>button:last-of-type]:hidden">
                <div className="flex flex-col h-full">

                  {/* Mobile Header */}
                  <div className="flex items-center justify-between px-4 py-4 bg-white border-b border-black/8">
                    <Link href="/" className="flex items-center gap-2.5" onClick={() => setIsMobileMenuOpen(false)}>
                      <div className="h-8 w-8 rounded-xl overflow-hidden">
                        <Image src="/logo.png" alt="ValleyNuts" width={32} height={32} className="w-full h-full object-cover" />
                      </div>
                      <span className="text-lg font-bold text-walnut">ValleyNuts<span className="text-terracotta">.</span></span>
                    </Link>
                    <button onClick={() => setIsMobileMenuOpen(false)}
                      className="h-8 w-8 rounded-full bg-black/5 flex items-center justify-center text-walnut hover:bg-black/10 transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Search */}
                  <div className="px-4 py-3 border-b">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="text" placeholder="Search products…"
                        className="w-full pl-10 rounded-xl bg-muted border-0 h-10" />
                    </div>
                  </div>

                  {/* Quick categories */}
                  <div className="px-4 py-3 border-b">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2.5">Quick Shop</p>
                    <div className="grid grid-cols-4 gap-2">
                      {shopCategories.map(cat => (
                        <Link key={cat.href} href={cat.href} onClick={() => setIsMobileMenuOpen(false)}
                          className="flex flex-col items-center gap-1 p-2 rounded-xl bg-muted hover:bg-terracotta/10 transition-colors">
                          <span className="text-xl">{cat.emoji}</span>
                          <span className="text-[10px] font-medium text-walnut leading-tight text-center">{cat.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Nav links */}
                  <nav className="flex-1 overflow-auto px-4 py-3">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2.5">Navigate</p>
                    <div className="space-y-1">
                      {navLinks.map(link => {
                        const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
                        return (
                          <Link key={link.href} href={link.href} onClick={() => setIsMobileMenuOpen(false)}
                            className={`flex items-center justify-between px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                              isActive ? "bg-walnut text-white" : "text-walnut hover:bg-muted"
                            }`}>
                            {link.label}
                            <ChevronRight className="h-4 w-4 opacity-50" />
                          </Link>
                        );
                      })}
                    </div>
                  </nav>

                  {/* Profile / Sign-in */}
                  <div className="px-4 py-4 border-t bg-muted/30">
                    {user ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-3 p-3 bg-walnut/5 rounded-xl border border-walnut/10">
                          <div className="h-10 w-10 rounded-full border-2 border-terracotta/30 overflow-hidden flex items-center justify-center bg-terracotta/10 shrink-0">
                            {isGoogleUser && user.photoURL ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={user.photoURL} alt="avatar" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                            ) : (
                              <span className="text-sm font-bold text-terracotta">
                                {(user.displayName?.[0] ?? user.phoneNumber?.[3] ?? "U").toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-walnut truncate">
                              {user.displayName ?? user.phoneNumber ?? "Account"}
                            </p>
                            {user.email && <p className="text-xs text-muted-foreground truncate">{user.email}</p>}
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          {([
                            { href: "/account",            icon: User,       label: "Profile" },
                            { href: "/account?tab=orders", icon: Package,    label: "Orders" },
                            { href: "/account?tab=help",   icon: HelpCircle, label: "Help" },
                          ] as const).map(item => (
                            <Link key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)}
                              className="flex flex-col items-center gap-1 p-3 rounded-xl bg-muted/60 hover:bg-terracotta/10 transition-colors">
                              <item.icon className="h-4 w-4 text-terracotta" />
                              <span className="text-[10px] font-medium text-walnut">{item.label}</span>
                            </Link>
                          ))}
                        </div>

                        <button onClick={() => { logout(); setIsMobileMenuOpen(false); }}
                          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-earth/20 text-sm text-muted-foreground hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all">
                          <LogOut className="h-4 w-4" /> Sign out
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => { openAuth(); setIsMobileMenuOpen(false); }}
                        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-terracotta text-white text-sm font-semibold hover:bg-terracotta/90 transition-colors">
                        <User className="h-4 w-4" /> Sign In
                      </button>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Search bar — expands below nav */}
        {isSearchOpen && (
          <div className="py-3 border-t border-white/10 animate-in slide-in-from-top-2">
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search almonds, walnuts, gift boxes…"
                className="w-full pl-11 pr-11 py-5 rounded-xl bg-white border-0 text-base shadow-sm"
                autoFocus
              />
              <button
                className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
                onClick={() => setIsSearchOpen(false)}
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
