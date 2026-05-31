"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import {
  Globe, MessageCircle, Mail, Phone,
  Shield, Truck, Award, Leaf,
  ArrowRight, MapPin, CheckCircle2, Heart, Star,
} from "lucide-react";

const links = [
  {
    title: "Shop",
    items: [
      { label: "All Products", href: "/shop" },
      { label: "Kashmiri Walnuts", href: "/shop?category=nuts" },
      { label: "Mamra Almonds", href: "/shop?category=nuts" },
      { label: "Dried Apricots", href: "/shop?category=dried-fruits" },
      { label: "Gift Boxes", href: "/gifting" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "Our Story", href: "/why-us" },
      { label: "Nutrition Guide", href: "/nutrition" },
      { label: "Quality Promise", href: "/why-us" },
      { label: "Farm Partnerships", href: "/why-us" },
    ],
  },
  {
    title: "Support",
    items: [
      { label: "Help Center", href: "/support" },
      { label: "Track Order", href: "/support" },
      { label: "Shipping & Returns", href: "/support" },
      { label: "Contact Us", href: "/support" },
    ],
  },
];

const social = [
  { icon: Heart,          href: "https://www.instagram.com/valleynuts_in", label: "Instagram" },
  { icon: Globe,          href: "https://www.facebook.com/valleynuts.shop", label: "Facebook" },
  { icon: MessageCircle,  href: "https://wa.me/919876543210", label: "WhatsApp" },
  { icon: Star,           href: "#", label: "YouTube" },
];

const trustBadges = [
  { icon: Shield, label: "FSSAI Certified",  sub: "Licensed food business" },
  { icon: Award,  label: "Lab Tested",        sub: "Every single batch" },
  { icon: Truck,  label: "Free Shipping",     sub: "On orders ₹499+" },
  { icon: Leaf,   label: "100% Natural",      sub: "Zero preservatives" },
];

const legal = [
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy",     href: "#" },
  { label: "Refund Policy",      href: "#" },
];

const kashmirRegions = ["Lolab Valley", "Sopore", "Pulwama", "Shopian", "Kargil"];

export function Footer() {
  const [email, setEmail]       = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (email.trim()) { setSubscribed(true); setEmail(""); }
  }

  return (
    <footer className="bg-walnut text-cream relative overflow-hidden">

      {/* Ambient background glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-terracotta/6 rounded-full blur-[100px]" />
        <div className="absolute -bottom-40 -left-40 w-[400px] h-[400px] bg-gold/5 rounded-full blur-[100px]" />
        <div className="absolute inset-0 opacity-[0.018]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)", backgroundSize: "56px 56px" }} />
      </div>

      {/* ── Trust badges row ── */}
      <div className="relative z-10 border-b border-white/8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {trustBadges.map(b => (
              <div key={b.label} className="group flex items-center gap-3.5">
                <div className="h-10 w-10 rounded-2xl bg-terracotta/12 border border-terracotta/20 flex items-center justify-center shrink-0 group-hover:bg-terracotta/22 group-hover:border-terracotta/35 transition-all duration-200">
                  <b.icon className="h-4.5 w-4.5 text-terracotta" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white leading-none mb-0.5">{b.label}</p>
                  <p className="text-[10px] text-cream/38 leading-none">{b.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main grid ── */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-12 gap-10 lg:gap-8">

          {/* Brand column — lg:col-span-4 */}
          <div className="col-span-2 sm:col-span-4 lg:col-span-4 space-y-6">

            {/* Logo + name */}
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="h-10 w-10 rounded-2xl overflow-hidden shadow-lg ring-1 ring-white/10 shrink-0 group-hover:ring-terracotta/40 transition-all duration-200">
                <Image src="/logo.png" alt="ValleyNuts" width={40} height={40} className="w-full h-full object-cover" />
              </div>
              <div>
                <span className="text-lg font-extrabold text-white tracking-tight leading-none">
                  ValleyNuts<span className="text-terracotta">.</span>
                </span>
                <p className="text-[10px] text-cream/35 tracking-[0.12em] uppercase leading-none mt-0.5">Kashmir Valley</p>
              </div>
            </Link>

            {/* Tagline */}
            <p className="text-sm text-cream/50 leading-relaxed max-w-[280px]">
              Authentic dry fruits sourced directly from the valleys of Jammu & Kashmir — lab-tested, FSSAI certified, trusted by 50,000+ families.
            </p>

            {/* Kashmir origin strip */}
            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white/4 border border-white/8">
              <MapPin className="h-3.5 w-3.5 text-terracotta shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] font-bold text-white/70 uppercase tracking-[0.12em] mb-1.5">Sourced from J&K</p>
                <div className="flex flex-wrap gap-1.5">
                  {kashmirRegions.map(r => (
                    <span key={r} className="text-[10px] text-cream/45 bg-white/5 border border-white/8 px-2 py-0.5 rounded-full">{r}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Contact */}
            <div className="space-y-2.5">
              <a href="mailto:valleynuts@valleynuts.shop"
                className="flex items-center gap-2.5 text-xs text-cream/45 hover:text-cream transition-colors duration-150 group/link">
                <div className="h-6 w-6 rounded-lg bg-white/5 flex items-center justify-center shrink-0 group-hover/link:bg-terracotta/20 transition-colors duration-150">
                  <Mail className="h-3 w-3 text-terracotta" />
                </div>
                valleynuts@valleynuts.shop
              </a>
              <a href="tel:+919876543210"
                className="flex items-center gap-2.5 text-xs text-cream/45 hover:text-cream transition-colors duration-150 group/link">
                <div className="h-6 w-6 rounded-lg bg-white/5 flex items-center justify-center shrink-0 group-hover/link:bg-terracotta/20 transition-colors duration-150">
                  <Phone className="h-3 w-3 text-terracotta" />
                </div>
                +91 98765 43210
              </a>
            </div>

            {/* Social icons */}
            <div className="flex gap-2">
              {social.map(s => (
                <Link key={s.label} href={s.href} aria-label={s.label}
                  className="h-9 w-9 rounded-xl bg-white/6 border border-white/8 hover:bg-terracotta hover:border-terracotta flex items-center justify-center transition-all duration-200 group/social">
                  <s.icon className="h-3.5 w-3.5 text-cream/50 group-hover/social:text-white transition-colors duration-200" />
                </Link>
              ))}
            </div>
          </div>

          {/* Link columns — lg:col-span-5 */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-5 grid grid-cols-3 gap-6 lg:gap-8">
            {links.map(col => (
              <div key={col.title}>
                <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.18em] mb-4">{col.title}</p>
                <ul className="space-y-3">
                  {col.items.map(item => (
                    <li key={item.label}>
                      <Link href={item.href}
                        className="text-sm text-cream/45 hover:text-terracotta transition-colors duration-150 leading-none">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Newsletter — lg:col-span-3 */}
          <div className="col-span-2 sm:col-span-1 lg:col-span-3">
            <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.18em] mb-4">Stay in the loop</p>

            <p className="text-xs text-cream/40 leading-relaxed mb-4">
              Harvest updates, exclusive offers & Kashmir stories — straight to your inbox.
            </p>

            {subscribed ? (
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-terracotta/15 border border-terracotta/25">
                <CheckCircle2 className="h-4 w-4 text-terracotta shrink-0" />
                <p className="text-xs font-semibold text-terracotta">You&apos;re subscribed!</p>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-white/6 border border-white/10 text-white placeholder:text-cream/25 text-xs focus:outline-none focus:border-terracotta/50 focus:bg-white/9 transition-all duration-200"
                />
                <button type="submit"
                  className="w-full flex items-center justify-center gap-2 h-9 rounded-xl bg-terracotta hover:bg-terracotta/85 text-white text-xs font-semibold transition-all duration-200 hover:scale-[1.02] shadow-lg shadow-terracotta/20">
                  Subscribe <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            )}

            {/* Mini cert badges */}
            <div className="mt-6 space-y-2">
              {[
                { emoji: "🏛️", text: "FSSAI Licensed" },
                { emoji: "📋", text: "ISO 22000 Certified" },
                { emoji: "🌿", text: "GI Tagged Products" },
              ].map(c => (
                <div key={c.text} className="flex items-center gap-2">
                  <span className="text-sm">{c.emoji}</span>
                  <span className="text-[11px] text-cream/35">{c.text}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="relative z-10 border-t border-white/8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">

            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-5">
              <p className="text-[11px] text-cream/30">© 2026 ValleyNuts. All rights reserved.</p>
              <span className="hidden sm:inline h-3 w-px bg-white/12" />
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-terracotta/60 shrink-0" />
                <p className="text-[11px] text-cream/25">FSSAI Licensed · Sourced from Jammu & Kashmir · Made with ❤️ in India</p>
              </div>
            </div>

            <div className="flex items-center gap-5 flex-wrap justify-center">
              {legal.map(l => (
                <Link key={l.label} href={l.href}
                  className="text-[11px] text-cream/30 hover:text-cream/65 transition-colors duration-150">
                  {l.label}
                </Link>
              ))}
            </div>

          </div>
        </div>
      </div>

    </footer>
  );
}
