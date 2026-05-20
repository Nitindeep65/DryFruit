import Link from "next/link";
import { Camera, Globe, MessageCircle, Video, Mail, Phone } from "lucide-react";

const links = [
  {
    title: "Shop",
    items: [
      { label: "All Products", href: "/shop" },
      { label: "Nuts", href: "/shop?category=nuts" },
      { label: "Dried Fruits", href: "/shop?category=dried-fruits" },
      { label: "Gift Boxes", href: "/gifting" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "Our Story", href: "/why-us" },
      { label: "Nutrition Guide", href: "/nutrition" },
      { label: "Sustainability", href: "/why-us" },
    ],
  },
  {
    title: "Support",
    items: [
      { label: "Help Center", href: "/support" },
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

export function Footer() {
  return (
    <footer className="bg-walnut text-cream">
      <div className="container mx-auto px-4 sm:px-6 py-12">

        {/* Main grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 lg:gap-12">

          {/* Brand */}
          <div className="col-span-2 sm:col-span-1 space-y-4">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="h-9 w-9 rounded-xl bg-terracotta flex items-center justify-center shadow-md">
                <span className="text-base">🥜</span>
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                DryFruit<span className="text-terracotta">.</span>
              </span>
            </Link>

            <p className="text-sm text-cream/60 leading-relaxed">
              Premium dry fruits from Kashmir. Trusted by 50,000+ families across India.
            </p>

            <div className="space-y-1.5">
              <a href="mailto:support@dryfruit.com" className="flex items-center gap-2 text-xs text-cream/50 hover:text-cream transition-colors">
                <Mail className="h-3.5 w-3.5 text-terracotta shrink-0" />
                support@dryfruit.com
              </a>
              <a href="tel:+919876543210" className="flex items-center gap-2 text-xs text-cream/50 hover:text-cream transition-colors">
                <Phone className="h-3.5 w-3.5 text-terracotta shrink-0" />
                +91 98765 43210
              </a>
            </div>

            <div className="flex gap-2 pt-1">
              {social.map(s => (
                <Link key={s.label} href={s.href} aria-label={s.label}
                  className="h-8 w-8 rounded-lg bg-cream/8 hover:bg-terracotta flex items-center justify-center transition-colors">
                  <s.icon className="h-3.5 w-3.5 text-cream/60 hover:text-white" />
                </Link>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {links.map(col => (
            <div key={col.title}>
              <p className="text-xs font-bold text-white uppercase tracking-widest mb-4">{col.title}</p>
              <ul className="space-y-2.5">
                {col.items.map(item => (
                  <li key={item.label}>
                    <Link href={item.href}
                      className="text-sm text-cream/55 hover:text-terracotta transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-cream/10 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-cream/40">© 2025 DryFruit. All rights reserved.</p>
          <div className="flex gap-5">
            {["Privacy Policy", "Terms", "Refund Policy"].map(l => (
              <Link key={l} href="#" className="text-xs text-cream/40 hover:text-cream/70 transition-colors">{l}</Link>
            ))}
          </div>
        </div>

      </div>
    </footer>
  );
}
