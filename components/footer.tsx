"use client";

import Link from "next/link";
import { 
  Camera, 
  Globe, 
  MessageCircle,
  Mail, 
  Phone, 
  MapPin,
  ArrowRight,
  Sparkles,
  Shield,
  Truck,
  Award,
  Clock,
  Share2,
  Video
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const footerLinks = {
  shop: [
    { label: "All Products", href: "/shop" },
    { label: "Premium Almonds", href: "/shop?category=nuts" },
    { label: "Kashmiri Walnuts", href: "/shop?category=nuts" },
    { label: "Gift Boxes", href: "/gifting" },
    { label: "Wholesale", href: "/shop" },
  ],
  company: [
    { label: "About Us", href: "/why-us" },
    { label: "Our Story", href: "/why-us" },
    { label: "Kashmir Heritage", href: "/why-us" },
    { label: "Quality Promise", href: "/why-us" },
    { label: "Sustainability", href: "/why-us" },
  ],
  support: [
    { label: "Help Center", href: "/support" },
    { label: "Track Order", href: "/support" },
    { label: "Shipping & Returns", href: "/support" },
    { label: "FAQs", href: "/support" },
    { label: "Contact Us", href: "/support" },
  ],
  legal: [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
    { label: "Refund Policy", href: "#" },
    { label: "Cookie Policy", href: "#" },
  ],
};

const trustBadges = [
  { icon: Shield, label: "FSSAI Certified" },
  { icon: Award, label: "Premium Quality" },
  { icon: Truck, label: "Free Shipping" },
  { icon: Clock, label: "24/7 Support" },
];

const socialLinks = [
  { icon: Camera, href: "#", label: "Instagram" },
  { icon: Globe, href: "#", label: "Facebook" },
  { icon: MessageCircle, href: "#", label: "Twitter" },
  { icon: Video, href: "#", label: "YouTube" },
];

export function Footer() {
  return (
    <footer className="bg-walnut text-cream overflow-hidden">
      {/* Trust Bar */}
      <div className="border-b border-cream/10">
        <div className="container mx-auto px-4 sm:px-6 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {trustBadges.map((badge, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-cream/5 flex items-center justify-center">
                  <badge.icon className="h-5 w-5 text-terracotta" />
                </div>
                <span className="text-sm font-medium text-cream/80">{badge.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Brand Section */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-terracotta to-earth flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all">
                <span className="text-white text-xl">🥜</span>
              </div>
              <div>
                <span className="text-2xl font-bold text-white tracking-tight">
                  DryFruit
                </span>
                <Badge className="ml-2 bg-terracotta/20 text-terracotta border-0 text-[10px]">
                  PREMIUM
                </Badge>
              </div>
            </Link>
            
            <p className="text-cream/70 text-sm leading-relaxed max-w-xs">
              Premium quality dry fruits direct from Kashmir to your doorstep. 
              Trusted by 50,000+ families across India.
            </p>

            {/* Contact Info */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-cream/70">
                <div className="h-8 w-8 rounded-lg bg-cream/5 flex items-center justify-center">
                  <Mail className="h-4 w-4 text-terracotta" />
                </div>
                <span>support@dryfruit.com</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-cream/70">
                <div className="h-8 w-8 rounded-lg bg-cream/5 flex items-center justify-center">
                  <Phone className="h-4 w-4 text-terracotta" />
                </div>
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-cream/70">
                <div className="h-8 w-8 rounded-lg bg-cream/5 flex items-center justify-center">
                  <MapPin className="h-4 w-4 text-terracotta" />
                </div>
                <span>Srinagar, Kashmir, India</span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex gap-2">
              {socialLinks.map((social, i) => (
                <Link
                  key={i}
                  href={social.href}
                  className="h-10 w-10 rounded-xl bg-cream/5 hover:bg-terracotta flex items-center justify-center transition-all hover:scale-110 group"
                  aria-label={social.label}
                >
                  <social.icon className="h-4 w-4 text-cream/60 group-hover:text-white" />
                </Link>
              ))}
            </div>
          </div>

          {/* Newsletter Section */}
          <div className="lg:col-span-3 lg:border-l lg:border-cream/10 lg:pl-8">
            <h4 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-terracotta" />
              Newsletter
            </h4>
            <p className="text-sm text-cream/70 mb-4">
              Subscribe for exclusive offers, new products, and health tips.
            </p>
            <div className="space-y-3">
              <Input
                type="email"
                placeholder="Enter your email"
                className="bg-cream/5 border-cream/10 text-white placeholder:text-cream/40 focus:border-terracotta h-11"
              />
              <Button className="w-full bg-terracotta hover:bg-terracotta/90 text-white h-11">
                Subscribe
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-cream/50 mt-3">
              By subscribing, you agree to our Privacy Policy.
            </p>
          </div>

          {/* Links Grid */}
          <div className="lg:col-span-5 grid grid-cols-3 gap-8">
            {/* Shop */}
            <div>
              <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">
                Shop
              </h4>
              <ul className="space-y-3">
                {footerLinks.shop.map((link, i) => (
                  <li key={i}>
                    <Link
                      href={link.href}
                      className="text-sm text-cream/60 hover:text-terracotta transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">
                Company
              </h4>
              <ul className="space-y-3">
                {footerLinks.company.map((link, i) => (
                  <li key={i}>
                    <Link
                      href={link.href}
                      className="text-sm text-cream/60 hover:text-terracotta transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">
                Support
              </h4>
              <ul className="space-y-3">
                {footerLinks.support.map((link, i) => (
                  <li key={i}>
                    <Link
                      href={link.href}
                      className="text-sm text-cream/60 hover:text-terracotta transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <Separator className="my-8 bg-cream/10" />
        
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-cream/50">
            2024 DryFruit. All rights reserved. Made with in Kashmir
          </p>
          <div className="flex gap-6">
            {footerLinks.legal.map((link, i) => (
              <Link
                key={i}
                href={link.href}
                className="text-sm text-cream/50 hover:text-cream transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
