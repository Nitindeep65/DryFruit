"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Camera, Globe, MessageCircle, Video, Mail, Phone, Shield, Truck, Award, Leaf, ArrowRight } from "lucide-react";

const links = [
  {
    title: "Shop",
    items: [
      { label: "All Products", href: "/shop" },
      { label: "Nuts", href: "/shop?category=nuts" },
      { label: "Dried Fruits", href: "/shop?category=dried-fruits" },
      { label: "Seeds & Mixes", href: "/shop?category=seeds" },
      { label: "Gift Boxes", href: "/gifting" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "Our Story", href: "/why-us" },
      { label: "Nutrition Guide", href: "/nutrition" },
      { label: "Quality Promise", href: "/why-us" },
      { label: "Sustainability", href: "/why-us" },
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
  { icon: Camera, href: "#", label: "Instagram" },
  { icon: Globe, href: "#", label: "Facebook" },
  { icon: MessageCircle, href: "#", label: "WhatsApp" },
  { icon: Video, href: "#", label: "YouTube" },
];

const trustBadges = [
  { icon: Shield, label: "FSSAI Certified", sub: "Reg. 12719999000xxx" },
  { icon: Award, label: "Lab Tested", sub: "Every batch" },
  { icon: Truck, label: "Free Shipping", sub: "On orders ₹499+" },
  { icon: Leaf, label: "100% Natural", sub: "No preservatives" },
];

const legal = [
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "#" },
  { label: "Refund Policy", href: "#" },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (email.trim()) { setSubscribed(true); setEmail(""); }
  }

  return (
    <footer className="bg-walnut text-cream">

      {/* ── Trust badges row ── */}
      <div className="border-b border-cream/8">
        <div className="container mx-auto px-4 sm:px-6 py-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {trustBadges.map(b => (
              <div key={b.label} className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-terracotta/15 flex items-center justify-center shrink-0">
                  <b.icon className="h-4 w-4 text-terracotta" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">{b.label}</p>
                  <p className="text-[10px] text-cream/40">{b.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main grid ── */}
      <div className="container mx-auto px-4 sm:px-6 py-10 lg:py-12">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-10">

          {/* Brand column — spans 2 on mobile, 1 on sm, 2 on lg */}
          <div className="col-span-2 sm:col-span-1 lg:col-span-2 space-y-5">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl overflow-hidden shadow-md shrink-0">
                <Image src="/logo.png" alt="ValleyNuts" width={36} height={36} className="w-full h-full object-cover" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                ValleyNuts<span className="text-terracotta">.</span>
              </span>
            </Link>

            <p className="text-sm text-cream/55 leading-relaxed max-w-xs">
              Premium lab-tested dry fruits sourced directly from the valleys of Kashmir. Trusted by 50,000+ families across India since 2021.
            </p>

            {/* Contact */}
            <div className="space-y-2">
              <a href="mailto:valleynuts@valleynuts.shop" className="flex items-center gap-2 text-xs text-cream/50 hover:text-cream transition-colors">
                <Mail className="h-3.5 w-3.5 text-terracotta shrink-0" />
                valleynuts@valleynuts.shop
              </a>
              <a href="tel:+919876543210" className="flex items-center gap-2 text-xs text-cream/50 hover:text-cream transition-colors">
                <Phone className="h-3.5 w-3.5 text-terracotta shrink-0" />
                +91 98765 43210
              </a>
            </div>

            {/* Social icons */}
            <div className="flex gap-2">
              {social.map(s => (
                <Link key={s.label} href={s.href} aria-label={s.label}
                  className="h-8 w-8 rounded-lg bg-cream/8 hover:bg-terracotta flex items-center justify-center transition-colors">
                  <s.icon className="h-3.5 w-3.5 text-cream/55" />
                </Link>
              ))}
            </div>

            {/* Newsletter */}
            <div className="pt-1">
              <p className="text-xs font-semibold text-white mb-2">Get exclusive offers</p>
              {subscribed ? (
                <p className="text-xs text-terracotta font-medium">🎉 You&apos;re subscribed!</p>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Your email"
                    required
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-cream/8 border border-cream/15 text-white placeholder:text-cream/30 text-xs focus:outline-none focus:border-terracotta/50 transition-colors"
                  />
                  <button type="submit"
                    className="h-8 w-8 shrink-0 rounded-lg bg-terracotta hover:bg-terracotta/90 flex items-center justify-center transition-colors">
                    <ArrowRight className="h-3.5 w-3.5 text-white" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Link columns */}
          {links.map(col => (
            <div key={col.title}>
              <p className="text-[11px] font-bold text-white uppercase tracking-widest mb-4">{col.title}</p>
              <ul className="space-y-2.5">
                {col.items.map(item => (
                  <li key={item.label}>
                    <Link href={item.href}
                      className="text-sm text-cream/50 hover:text-terracotta transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="border-t border-cream/8">
        <div className="container mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <p className="text-xs text-cream/35">© 2026 ValleyNuts. All rights reserved.</p>
            <span className="hidden sm:inline text-cream/20">·</span>
            <p className="text-xs text-cream/30">FSSAI Licensed Food Business Operator · Made with ❤️ in Kashmir</p>
          </div>
          <div className="flex gap-4 flex-wrap justify-center">
            {legal.map(l => (
              <Link key={l.label} href={l.href}
                className="text-xs text-cream/35 hover:text-cream/70 transition-colors">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

    </footer>
  );
}
