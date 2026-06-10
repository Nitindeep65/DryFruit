"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  Mail, Phone, MapPin, ArrowRight, CheckCircle2,
  Heart, Globe, MessageCircle, Play,
} from "lucide-react";

const shopLinks = [
  { label: "All Products",    href: "/shop" },
  { label: "Nuts & Almonds",  href: "/shop?category=nuts" },
  { label: "Dried Fruits",    href: "/shop?category=dried-fruits" },
  { label: "Gift Boxes",      href: "/gifting" },
  { label: "Seeds & Mixes",   href: "/shop?category=seeds" },
];

const companyLinks = [
  { label: "Our Story",       href: "/why-us" },
  { label: "Nutrition Guide", href: "/nutrition" },
  { label: "Track Order",     href: "/track" },
  { label: "Support",         href: "/support" },
  { label: "Terms",           href: "/terms" },
];

const certs = ["FSSAI Licensed", "Lab Tested", "GI Tagged", "ISO 22000"];

export function Footer() {
  const [email, setEmail]           = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) { setSubscribed(true); setEmail(""); }
  };

  return (
    <footer className="bg-[#FAFAF8] border-t border-earth/10 print:hidden">

      {/* ── Big CTA band ── */}
      <div className="bg-walnut overflow-hidden relative">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -right-32 -top-32 w-80 h-80 bg-terracotta/15 rounded-full blur-[80px]" />
          <div className="absolute -left-20 -bottom-20 w-60 h-60 bg-gold/10 rounded-full blur-[60px]" />
        </div>
        <div className="relative container mx-auto px-5 sm:px-8 py-14 sm:py-16 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left">
            <p className="text-xs font-bold text-terracotta uppercase tracking-widest mb-2">Fresh from the valley</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
              Your Daily Dose of<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-terracotta to-gold">Kashmir&apos;s Best</span>
            </h2>
            <p className="mt-3 text-sm text-white/55 max-w-sm mx-auto md:mx-0">
              Farm-direct, lab-tested almonds, walnuts & saffron — delivered to your door.
            </p>
            <div className="flex items-center gap-6 mt-5 justify-center md:justify-start">
              {["50K+ Customers", "4.8★ Rating", "100% Natural"].map(s => (
                <div key={s} className="text-center">
                  <p className="text-xs font-bold text-white/80">{s}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link href="/shop">
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <button className="flex items-center gap-2 bg-terracotta hover:bg-terracotta/90 text-white font-bold text-sm px-7 py-3.5 rounded-full shadow-lg shadow-terracotta/30 transition-colors">
                  Shop Now <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            </Link>
            <Link href="/gifting">
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <button className="flex items-center gap-2 border-2 border-white/25 bg-white/8 hover:bg-white/15 text-white font-semibold text-sm px-7 py-3.5 rounded-full transition-colors">
                  🎁 Gift Someone
                </button>
              </motion.div>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Main footer body ── */}
      <div className="container mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">

          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="h-10 w-10 rounded-xl overflow-hidden shadow-sm group-hover:shadow-md transition-shadow">
                <Image src="/logo.png" alt="ValleyNuts" width={40} height={40} className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-base font-black text-walnut">Valley<span className="text-terracotta">Nuts</span></p>
                <p className="text-[10px] text-muted-foreground tracking-widest uppercase">Kashmir · Pure · Direct</p>
              </div>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Authentic Kashmiri dry fruits, sourced directly from mountain farms and delivered to 50,000+ happy families across India.
            </p>

            {/* Contact */}
            <div className="space-y-2.5">
              <a href="mailto:hello@valleynuts.shop" className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-terracotta transition-colors group">
                <div className="h-7 w-7 rounded-lg bg-terracotta/8 flex items-center justify-center shrink-0">
                  <Mail className="h-3.5 w-3.5 text-terracotta" />
                </div>
                hello@valleynuts.shop
              </a>
              <a href="tel:+919876543210" className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-terracotta transition-colors">
                <div className="h-7 w-7 rounded-lg bg-terracotta/8 flex items-center justify-center shrink-0">
                  <Phone className="h-3.5 w-3.5 text-terracotta" />
                </div>
                +91 98765 43210
              </a>
              <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <div className="h-7 w-7 rounded-lg bg-terracotta/8 flex items-center justify-center shrink-0">
                  <MapPin className="h-3.5 w-3.5 text-terracotta" />
                </div>
                Jammu & Kashmir, India
              </div>
            </div>

            {/* Social */}
            <div className="flex gap-2">
              {[
                { icon: Heart,          href: "https://instagram.com/valleynuts_in", label: "Instagram" },
                { icon: Globe,          href: "https://facebook.com/valleynuts",     label: "Facebook" },
                { icon: MessageCircle,  href: "https://wa.me/919876543210",          label: "WhatsApp" },
                { icon: Play,           href: "#",                                   label: "YouTube" },
              ].map(s => (
                <motion.a key={s.label} href={s.href} aria-label={s.label}
                  className="h-9 w-9 rounded-xl border border-earth/15 bg-white flex items-center justify-center text-muted-foreground hover:text-terracotta hover:border-terracotta/40 hover:bg-terracotta/5 transition-all shadow-sm"
                  whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.93 }}>
                  <s.icon className="h-4 w-4" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Shop links */}
          <div>
            <p className="text-xs font-black text-walnut uppercase tracking-widest mb-5">Shop</p>
            <ul className="space-y-3">
              {shopLinks.map(l => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sm text-muted-foreground hover:text-terracotta transition-colors flex items-center gap-1.5 group">
                    <span className="h-1 w-1 rounded-full bg-earth/30 group-hover:bg-terracotta transition-colors shrink-0" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company links */}
          <div>
            <p className="text-xs font-black text-walnut uppercase tracking-widest mb-5">Company</p>
            <ul className="space-y-3">
              {companyLinks.map(l => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sm text-muted-foreground hover:text-terracotta transition-colors flex items-center gap-1.5 group">
                    <span className="h-1 w-1 rounded-full bg-earth/30 group-hover:bg-terracotta transition-colors shrink-0" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <p className="text-xs font-black text-walnut uppercase tracking-widest mb-5">Newsletter</p>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              Harvest updates, exclusive deals & Kashmir stories in your inbox.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-sage/10 border border-sage/20">
                <CheckCircle2 className="h-4 w-4 text-sage shrink-0" />
                <p className="text-sm font-semibold text-sage">You&apos;re subscribed!</p>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2.5">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="w-full h-10 px-4 text-sm rounded-xl border border-earth/20 bg-white placeholder:text-muted-foreground/50 focus:outline-none focus:border-terracotta/50 focus:ring-2 focus:ring-terracotta/10 transition-all"
                />
                <button type="submit"
                  className="w-full h-10 flex items-center justify-center gap-2 rounded-xl bg-walnut hover:bg-walnut/90 text-white text-sm font-bold transition-all shadow-sm hover:shadow-md">
                  Subscribe <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            )}

            {/* Cert tags */}
            <div className="flex flex-wrap gap-1.5 mt-5">
              {certs.map(c => (
                <span key={c} className="text-[10px] font-semibold text-muted-foreground border border-earth/20 bg-white px-2.5 py-1 rounded-full">
                  ✓ {c}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="border-t border-earth/10 bg-white">
        <div className="container mx-auto px-5 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground/70 text-center sm:text-left">
            © 2026 ValleyNuts · FSSAI Licensed · Sourced from Jammu & Kashmir · Made with ❤️ in India
          </p>
          <div className="flex items-center gap-4">
            {[
              { label: "Terms",   href: "/terms" },
              { label: "Privacy", href: "#" },
              { label: "Refunds", href: "#" },
            ].map(l => (
              <Link key={l.label} href={l.href} className="text-xs text-muted-foreground/60 hover:text-terracotta transition-colors">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

    </footer>
  );
}
