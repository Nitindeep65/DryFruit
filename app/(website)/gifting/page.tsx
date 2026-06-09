import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { listProducts } from "@/lib/persistence/products";
import {
  Gift,
  Star,
  Users,
  Building2,
  Heart,
  ArrowRight,
  Check,
  Truck,
  Package,
  Sparkles,
  Phone,
  Mail,
  ChevronRight,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Kashmiri Dry Fruit Gift Boxes – Festive, Corporate & Custom Gifting",
  description:
    "Premium Kashmiri dry fruit gift boxes — Mamra almonds, walnuts, saffron & apricots from J&K farms. Perfect for Diwali, Eid, weddings & corporate gifting. Custom branding, bulk pricing & pan-India delivery. Starting ₹799.",
  alternates: { canonical: "https://www.valleynuts.shop/gifting" },
  openGraph: {
    title: "Kashmiri Dry Fruit Gift Boxes – Festive & Corporate Gifting | ValleyNuts",
    description:
      "Curated Kashmiri dry fruit gift boxes — Mamra almonds, walnuts & saffron from J&K. Custom branding for corporates. Bulk pricing available.",
    url: "https://www.valleynuts.shop/gifting",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

const occasions = [
  { emoji: "🪔", label: "Diwali" },
  { emoji: "🎉", label: "Eid" },
  { emoji: "💍", label: "Weddings" },
  { emoji: "🎂", label: "Birthdays" },
  { emoji: "🏢", label: "Corporate" },
  { emoji: "🎓", label: "Graduation" },
  { emoji: "🙏", label: "Puja" },
  { emoji: "❤️", label: "Thank You" },
];

const whyGift = [
  {
    emoji: "🎁",
    title: "Premium Packaging",
    desc: "Rigid gift boxes with magnetic closure, tissue paper lining, and a handwritten-style greeting card.",
  },
  {
    emoji: "🏷️",
    title: "Custom Branding",
    desc: "Add your company logo, brand colours, and personalised message for corporate orders.",
  },
  {
    emoji: "📦",
    title: "Bulk Pricing",
    desc: "Tiered discounts from 10 boxes onwards. The more you order, the more you save.",
  },
  {
    emoji: "🚚",
    title: "Pan-India Delivery",
    desc: "We ship to 19,000+ pin codes. Bulk orders dispatched within 48 hours with tracking.",
  },
  {
    emoji: "🧾",
    title: "GST Invoicing",
    desc: "Fully GST-compliant invoices for corporate purchases and expense reimbursement.",
  },
  {
    emoji: "✨",
    title: "Thoughtful Curation",
    desc: "Every box is curated by our nutrition team — balanced, premium, and genuinely delicious.",
  },
];

const pricingTiers = [
  { qty: "1–9 boxes", discount: "0%", label: "Retail", color: "border-earth/20 bg-white" },
  { qty: "10–24 boxes", discount: "8%", label: "Small Bulk", color: "border-terracotta/30 bg-terracotta/5" },
  { qty: "25–49 boxes", discount: "12%", label: "Medium Bulk", color: "border-gold/40 bg-gold/5" },
  { qty: "50+ boxes", discount: "18%", label: "Large Bulk", color: "border-sage/40 bg-sage/5", highlight: true },
];

export default async function GiftingPage() {
  let giftBoxes: any[] = [];
  try {
    const { products } = await listProducts({ category: "gift-boxes" as any });
    giftBoxes = products;
  } catch (error) {
    console.error("Error fetching gift-boxes from db:", error);
  }

  return (
    <div className="flex flex-col bg-[#FAF8F5]">

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-walnut">
        {/* Background orbs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-gold/15 rounded-full blur-3xl" />
          <div className="absolute -bottom-16 left-1/4 w-72 h-72 bg-terracotta/15 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left */}
            <div>
              <div className="flex items-center gap-2 mb-5">
                <span className="h-px w-8 bg-gold" />
                <span className="text-gold text-sm font-semibold tracking-widest uppercase">Premium Gifting</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-black text-white leading-[1.1] mb-5">
                Gifts That
                <span className="block text-gold mt-1">Truly Nourish</span>
              </h1>
              <p className="text-cream/65 text-base sm:text-lg leading-relaxed mb-8 max-w-lg">
                From Diwali to corporate events — our curated dry fruit gift boxes combine premium quality, elegant packaging, and genuine nutrition. A gift they'll actually remember.
              </p>

              {/* Occasion pills */}
              <div className="flex flex-wrap gap-2 mb-8">
                {occasions.map((o) => (
                  <span
                    key={o.label}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-cream/80 text-xs font-medium"
                  >
                    {o.emoji} {o.label}
                  </span>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="#gift-boxes">
                  <Button size="lg" className="w-full sm:w-auto bg-gold hover:bg-gold/90 text-walnut font-bold px-8 py-6 rounded-2xl shadow-xl">
                    <Gift className="mr-2 h-5 w-5" />
                    Shop Gift Boxes
                  </Button>
                </Link>
                <Link href="#corporate">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto border-2 border-white/20 bg-white/5 hover:bg-white/10 text-white px-8 py-6 rounded-2xl">
                    <Building2 className="mr-2 h-5 w-5" />
                    Corporate Enquiry
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right — floating stat cards */}
            <div className="relative hidden lg:block">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { value: "10,000+", label: "Gift boxes delivered", emoji: "📦" },
                  { value: "500+", label: "Corporate clients", emoji: "🏢" },
                  { value: "4.9★", label: "Gift box rating", emoji: "⭐" },
                  { value: "48h", label: "Bulk dispatch time", emoji: "🚀" },
                ].map((stat, i) => (
                  <div
                    key={stat.label}
                    className={`rounded-2xl p-5 border ${
                      i === 0 ? "bg-gold/20 border-gold/30" : "bg-white/8 border-white/12"
                    } ${i === 1 ? "mt-6" : ""}`}
                  >
                    <span className="text-2xl mb-2 block">{stat.emoji}</span>
                    <p className="text-2xl font-black text-white leading-none">{stat.value}</p>
                    <p className="text-cream/55 text-xs mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Why gift with us ──────────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-4">
              <span className="h-px w-8 bg-terracotta" />
              <span className="text-terracotta text-sm font-semibold tracking-widest uppercase">Why Choose Us</span>
              <span className="h-px w-8 bg-terracotta" />
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-walnut mb-3">
              Everything Taken Care Of
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
              From first enquiry to doorstep delivery — we handle every detail so you don't have to.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {whyGift.map((item) => (
              <div
                key={item.title}
                className="flex gap-4 p-5 sm:p-6 rounded-2xl bg-cream border border-earth/10 hover:border-terracotta/25 hover:shadow-md transition-all group"
              >
                <span className="text-3xl shrink-0 group-hover:scale-110 transition-transform">{item.emoji}</span>
                <div>
                  <h3 className="font-bold text-walnut mb-1.5">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Gift boxes ────────────────────────────────────────────────────── */}
      <section id="gift-boxes" className="py-16 sm:py-20 bg-gradient-to-b from-cream to-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-4">
              <span className="h-px w-8 bg-gold" />
              <span className="text-walnut/60 text-sm font-semibold tracking-widest uppercase">Our Collections</span>
              <span className="h-px w-8 bg-gold" />
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-walnut mb-3">
              Curated Gift Boxes
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base max-w-lg mx-auto">
              Hand-picked combinations of our finest dry fruits, beautifully packaged and ready to gift.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {giftBoxes.map((box, i) => {
              const discount = box.variants[0].compareAtPrice
                ? Math.round((1 - box.variants[0].price / box.variants[0].compareAtPrice) * 100)
                : 0;
              const gradients = [
                "from-amber-100 via-orange-50 to-yellow-50",
                "from-rose-100 via-pink-50 to-fuchsia-50",
              ];
              return (
                <div
                  key={box.id}
                  className="group relative rounded-3xl overflow-hidden bg-white border border-earth/10 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                >
                  {/* Image area */}
                  <div className={`relative h-52 sm:h-64 bg-gradient-to-br ${gradients[i % 2]} flex items-center justify-center overflow-hidden`}>
                    <span className="text-8xl sm:text-9xl group-hover:scale-110 transition-transform duration-500">🎁</span>
                    {/* Decorative circles */}
                    <div className="absolute top-4 right-4 w-24 h-24 rounded-full bg-white/20" />
                    <div className="absolute bottom-6 left-6 w-14 h-14 rounded-full bg-white/15" />
                    {discount > 0 && (
                      <span className="absolute top-4 left-4 bg-terracotta text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                        -{discount}% OFF
                      </span>
                    )}
                    {i === 0 && (
                      <span className="absolute top-4 right-4 bg-walnut text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                        🔥 Most Popular
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    {/* Rating */}
                    <div className="flex items-center gap-1.5 mb-3">
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, j) => (
                          <Star key={j} className="h-3.5 w-3.5 fill-gold text-gold" />
                        ))}
                      </div>
                      <span className="text-sm font-bold text-walnut">{box.rating}</span>
                      <span className="text-xs text-muted-foreground">({box.reviewCount} reviews)</span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-bold text-walnut mb-2">{box.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{box.shortDescription}</p>

                    {/* Contents */}
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {(box.ingredients as string[] || []).map((ing: string) => (
                        <span key={ing} className="text-xs font-medium text-earth bg-earth/8 border border-earth/15 px-2.5 py-1 rounded-full">
                          {ing}
                        </span>
                      ))}
                    </div>

                    {/* Variants */}
                    <div className="flex flex-wrap gap-2 mb-5">
                      {(box.variants as any[] || []).map((v: any) => (
                        <span key={v.id} className="text-xs font-semibold text-walnut bg-cream border border-earth/20 px-3 py-1.5 rounded-xl">
                          {v.weight}{v.weightUnit} — ₹{v.price}
                        </span>
                      ))}
                    </div>

                    {/* Price + CTA */}
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-black text-walnut">₹{box.variants[0].price}</span>
                          {box.variants[0].compareAtPrice && (
                            <span className="text-sm text-muted-foreground line-through">₹{box.variants[0].compareAtPrice}</span>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">Free shipping included</span>
                      </div>
                      <Link href={`/product/${box.slug}`}>
                        <Button className="bg-walnut hover:bg-walnut/90 text-white rounded-xl px-5 py-2.5 font-semibold shadow-md hover:shadow-lg transition-all">
                          View Box
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-10">
            <Link href="/shop?category=gift-boxes">
              <Button variant="outline" className="border-2 border-earth/20 hover:border-terracotta/40 px-8 py-3 rounded-xl font-semibold">
                View All Gift Options
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Bulk pricing tiers ────────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-4">
              <span className="h-px w-8 bg-terracotta" />
              <span className="text-terracotta text-sm font-semibold tracking-widest uppercase">Bulk Pricing</span>
              <span className="h-px w-8 bg-terracotta" />
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-walnut mb-3">
              The More You Order, The More You Save
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base max-w-lg mx-auto">
              Transparent tiered pricing — no hidden fees, no minimum order surprises.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {pricingTiers.map((tier) => (
              <div
                key={tier.qty}
                className={`relative rounded-2xl border-2 p-6 text-center transition-all ${tier.color} ${
                  tier.highlight ? "shadow-xl scale-105" : "shadow-sm"
                }`}
              >
                {tier.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-sage text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-md whitespace-nowrap">
                    Best Value
                  </span>
                )}
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{tier.label}</p>
                <p className="text-3xl font-black text-walnut mb-1">{tier.discount}</p>
                <p className="text-sm font-semibold text-walnut mb-3">discount</p>
                <p className="text-xs text-muted-foreground">{tier.qty}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Corporate section ─────────────────────────────────────────────── */}
      <section id="corporate" className="py-16 sm:py-20 lg:py-24 bg-gradient-to-br from-walnut to-earth relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-gold/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-terracotta/10 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left */}
            <div>
              <div className="flex items-center gap-2 mb-5">
                <span className="h-px w-8 bg-gold" />
                <span className="text-gold text-sm font-semibold tracking-widest uppercase">Corporate Gifting</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-white mb-5 leading-tight">
                Make a Lasting
                <span className="block text-gold mt-1">Impression</span>
              </h2>
              <p className="text-cream/65 text-base sm:text-lg leading-relaxed mb-8 max-w-lg">
                Custom branded gift boxes for employees, clients, and partners. We handle everything — from design to doorstep — with full GST compliance.
              </p>

              <ul className="space-y-3 mb-8">
                {[
                  "Bulk pricing from 10 boxes onwards",
                  "Custom logo & brand colour packaging",
                  "Pan-India delivery to 19,000+ pin codes",
                  "GST-compliant invoicing",
                  "Personalised message cards",
                  "Dedicated account manager for 50+ orders",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-cream/80 text-sm">
                    <span className="h-5 w-5 rounded-full bg-terracotta/30 border border-terracotta/50 flex items-center justify-center shrink-0">
                      <Check className="h-3 w-3 text-terracotta" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button size="lg" className="bg-gold hover:bg-gold/90 text-walnut font-bold px-8 py-6 rounded-2xl shadow-xl">
                  Request a Quote
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Link href="/support">
                  <Button size="lg" variant="outline" className="border-2 border-white/20 bg-white/5 hover:bg-white/10 text-white px-8 py-6 rounded-2xl">
                    <Phone className="mr-2 h-5 w-5" />
                    Talk to Us
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right — feature cards */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { emoji: "🎨", title: "Custom Branding", desc: "Your logo on every box" },
                { emoji: "📊", title: "Volume Discounts", desc: "Up to 18% off on bulk" },
                { emoji: "🚚", title: "Bulk Dispatch", desc: "48h turnaround" },
                { emoji: "🧾", title: "GST Invoice", desc: "Fully compliant" },
              ].map((item, i) => (
                <div
                  key={item.title}
                  className={`rounded-2xl p-5 border ${
                    i === 0 ? "bg-gold/15 border-gold/25" : "bg-white/8 border-white/12"
                  } ${i % 2 === 1 ? "mt-5" : ""}`}
                >
                  <span className="text-2xl mb-3 block">{item.emoji}</span>
                  <p className="text-white font-bold text-sm">{item.title}</p>
                  <p className="text-cream/50 text-xs mt-0.5">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Build your own CTA ────────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 bg-gradient-to-r from-terracotta/8 via-gold/8 to-sage/8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <span className="text-5xl mb-5 block">🛠️</span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-walnut mb-4">
              Build Your Own Gift Box
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base mb-8 max-w-xl mx-auto leading-relaxed">
              Pick your favourite dry fruits, choose a box size, add a personal message — and we'll take care of the rest. Perfect for dietary preferences and special occasions.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" className="bg-terracotta hover:bg-terracotta/90 text-white px-8 py-6 rounded-2xl font-bold shadow-xl">
                <Sparkles className="mr-2 h-5 w-5" />
                Start Building
              </Button>
              <Link href="/support">
                <Button size="lg" variant="outline" className="border-2 border-earth/25 hover:border-terracotta/40 px-8 py-6 rounded-2xl font-semibold">
                  <Mail className="mr-2 h-5 w-5" />
                  Get in Touch
                </Button>
              </Link>
            </div>

            {/* Mini trust row */}
            <div className="flex flex-wrap justify-center gap-6 mt-8">
              {[
                { icon: Package, text: "Premium packaging" },
                { icon: Truck, text: "Free shipping" },
                { icon: Heart, text: "100% natural" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Icon className="h-4 w-4 text-terracotta" />
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
