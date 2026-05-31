import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { VideoPlayer } from "@/components/video-player";
import {
  Shield, Leaf, Award, Truck, CheckCircle2, Microscope,
  MapPin, Heart, Users, Star, ArrowRight, Quote,
  Sprout, FlaskConical, PackageCheck, Handshake,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Our Story – ValleyNuts | Authentic Kashmiri Dry Fruits from J&K Farms",
  description:
    "The story behind ValleyNuts — sourcing authentic Kashmiri dry fruits directly from Lolab Valley, Sopore, Pulwama & Shopian since 2018. Lab-tested, FSSAI certified, zero middlemen.",
  keywords: [
    "kashmiri dry fruits brand",
    "kashmir valley nuts story",
    "authentic kashmiri walnuts",
    "lolab valley dry fruits",
    "jammu kashmir farm direct",
    "kashmiri mamra almonds brand",
  ],
  alternates: { canonical: "https://www.valleynuts.shop/why-us" },
  openGraph: {
    title: "Our Story – Authentic Kashmiri Dry Fruits from J&K Farms | ValleyNuts",
    description:
      "From a Kashmir road trip to 50,000+ happy customers — how ValleyNuts brings authentic J&K dry fruits directly to your kitchen.",
    url: "https://www.valleynuts.shop/why-us",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

// ─── Data ─────────────────────────────────────────────────────────────────────

const timeline = [
  {
    year: "2018",
    emoji: "🏔️",
    title: "The Walnut That Started It All",
    body: "On a road trip through Kashmir's Lolab Valley, our founder Arjun cracked open a freshly picked walnut from a local farmer. The flavour was incomparable to anything sold back in Mumbai — sweet, creamy, nothing like the stale, bitter nuts on supermarket shelves. He spent the next two weeks visiting orchards, talking to farmers, and asking one question: \"Why doesn't the rest of India get to taste this?\"",
  },
  {
    year: "2020",
    emoji: "🌱",
    title: "ValleyNuts Is Born",
    body: "After two years building farm partnerships and getting FSSAI certification, ValleyNuts launched online with just three SKUs — Kashmiri Walnuts, Kashmiri Almonds, and Whole Cashews. The first 100 orders were packed by hand in Arjun's apartment. Every single customer got a handwritten thank-you note.",
  },
  {
    year: "2021",
    emoji: "🔬",
    title: "The Lab-Testing Promise",
    body: "A competitor's product failed an aflatoxin test in a consumer report. While the industry scrambled, we had already been testing every batch for six months. We made lab reports public — scannable QR codes on every pack that link to the actual results. Transparency became our competitive advantage.",
  },
  {
    year: "2022",
    emoji: "🤝",
    title: "6 Valleys, One Promise",
    body: "We formalised long-term contracts with farming communities across Lolab Valley, Sopore, Pulwama, Gurez, Kargil, and Shopian — the heartland of Jammu & Kashmir. Fixed annual pricing means farmers can plan ahead; we get consistent quality. No middlemen, no auctions.",
  },
  {
    year: "2024",
    emoji: "🚀",
    title: "50,000 Families & Counting",
    body: "ValleyNuts crossed 50,000 orders. We opened a dedicated quality lab in Pune, launched our gifting line, and began working on nutritional research partnerships with two Indian universities. The handwritten notes stopped — but the obsession with quality never did.",
  },
];

const values = [
  {
    icon: Shield,
    color: "bg-terracotta/10 text-terracotta",
    title: "Uncompromising Quality",
    body: "Every batch is third-party lab tested — aflatoxins, moisture, pesticide residues, microbial counts. We publish the reports. You shouldn't have to take our word for it.",
  },
  {
    icon: Leaf,
    color: "bg-sage/10 text-sage",
    title: "Radical Transparency",
    body: "Every product page tells you the exact farm region, harvest year, and test results. Scan the QR code on the pack and read the actual lab report. No marketing fluff.",
  },
  {
    icon: Handshake,
    color: "bg-earth/10 text-earth",
    title: "Fair Farm Partnerships",
    body: "We pay farmers above MSP, sign multi-year contracts, and invest in their storage infrastructure. When farmers earn more, they care more. It shows in the produce.",
  },
  {
    icon: Heart,
    color: "bg-gold/10 text-gold",
    title: "Honest Pricing",
    body: "By cutting out 4 layers of distributors and middlemen, we sell premium quality at prices that actually make sense. No markup inflation, no loyalty-tax on repeat customers.",
  },
];

const qualitySteps = [
  { icon: Sprout,       step: "01", title: "Farm Selection",       body: "Direct partnerships. We visit every farm before onboarding." },
  { icon: Leaf,         step: "02", title: "Harvest Inspection",   body: "On-site quality assessment at the time of harvest." },
  { icon: FlaskConical, step: "03", title: "Lab Testing",          body: "Aflatoxin, moisture, pesticide & microbial screens." },
  { icon: Microscope,   step: "04", title: "Cleaning & Sorting",   body: "Advanced optical sorting + manual final inspection." },
  { icon: PackageCheck, step: "05", title: "Vacuum Packaging",     body: "Food-grade multi-layer, nitrogen-flushed, resealable." },
  { icon: Truck,        step: "06", title: "Fast Dispatch",        body: "Shipped within 24 hours. Temperature-conscious handling." },
];

const sourcingRegions = [
  { flag: "🏔️", region: "Lolab Valley, Kashmir",    products: ["Walnuts", "Dried Apricots"],           note: "Our founding farm region, since 2018" },
  { flag: "🌸", region: "Sopore, Kashmir",           products: ["Kashmiri Almonds", "Dried Figs"],      note: "Partnered since 2019" },
  { flag: "🌿", region: "Pulwama, Kashmir",          products: ["Saffron", "Dried Cherries"],           note: "Partnered since 2020" },
  { flag: "❄️", region: "Gurez Valley, J&K",        products: ["Pine Nuts", "Wild Honey"],             note: "Partnered since 2021" },
  { flag: "🍑", region: "Kargil, Ladakh",            products: ["Dried Apricots", "Mulberries"],        note: "Partnered since 2021" },
  { flag: "🌰", region: "Shopian, Kashmir",          products: ["Walnuts", "Apple Chips"],              note: "Partnered since 2022" },
];

const certifications = [
  { name: "FSSAI",         desc: "Food Safety & Standards Authority",    emoji: "🏛️" },
  { name: "ISO 22000",     desc: "Food Safety Management System",        emoji: "📋" },
  { name: "Organic India", desc: "Certified Organic Range",              emoji: "🌿" },
  { name: "APEDA",         desc: "Agricultural & Processed Food Export", emoji: "🏅" },
];

const testimonials = [
  {
    name: "Priya S.",
    location: "Mumbai",
    text: "I bought walnuts from three different brands before ValleyNuts. The difference in taste is night and day — these actually taste like the ones my grandmother used to get from Kashmir.",
    stars: 5,
  },
  {
    name: "Rahul M.",
    location: "Bangalore",
    text: "The QR code that links to real lab reports is what sold me. Every brand claims quality — ValleyNuts actually proves it.",
    stars: 5,
  },
  {
    name: "Deepa K.",
    location: "Delhi",
    text: "I appreciate that the pricing is honest. I was paying ₹200 more per kg for the same quality at a fancy brand. Switched and never looked back.",
    stars: 5,
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function WhyUsPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.valleynuts.shop" },
      { "@type": "ListItem", position: 2, name: "Our Story", item: "https://www.valleynuts.shop/why-us" },
    ],
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "From Kashmir's Valleys to Your Kitchen – The ValleyNuts Story",
    description: "How ValleyNuts sources authentic Kashmiri dry fruits directly from Lolab Valley, Sopore, Pulwama and Shopian farms since 2018.",
    author: { "@type": "Organization", name: "ValleyNuts" },
    publisher: {
      "@type": "Organization",
      name: "ValleyNuts",
      logo: { "@type": "ImageObject", url: "https://www.valleynuts.shop/logo.png" },
    },
    url: "https://www.valleynuts.shop/why-us",
    image: "https://www.valleynuts.shop/og-image.jpg",
    datePublished: "2020-01-01",
    dateModified: new Date().toISOString().split("T")[0],
    about: [
      { "@type": "Thing", name: "Kashmiri Dry Fruits" },
      { "@type": "Place", name: "Kashmir Valley, Jammu & Kashmir, India" },
    ],
  };

  return (
    <div className="flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />

      {/* ── Hero + Video ─────────────────────────────────────────────────── */}
      <section className="bg-walnut text-white relative overflow-hidden">
        {/* Ambient blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 right-0 w-[700px] h-[700px] bg-terracotta/8 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gold/6 rounded-full blur-[100px]" />
          <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)", backgroundSize: "64px 64px" }} />
        </div>

        {/* ── Top: split layout ── */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center py-20 sm:py-24 lg:py-28">

            {/* Left — text */}
            <div>
              {/* Eyebrow pill */}
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-terracotta/15 border border-terracotta/30 mb-8">
                <span className="h-1.5 w-1.5 rounded-full bg-terracotta animate-pulse" />
                <span className="text-terracotta text-[11px] font-bold tracking-[0.18em] uppercase">Est. 2020 · Our Story</span>
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-[3.75rem] xl:text-7xl font-extrabold leading-[1.03] tracking-tight mb-6">
                From Kashmir&apos;s<br />
                Valleys to Your<br />
                <span className="text-terracotta">Kitchen.</span>
              </h1>

              <p className="text-base sm:text-lg text-white/50 leading-relaxed max-w-lg mb-10">
                ValleyNuts started with a single walnut cracked open on a mountain road.
                Today we connect 50,000+ families with the finest lab-tested dry fruits,
                directly from the farms that grow them.
              </p>

              {/* Stats row */}
              <div className="grid grid-cols-4 gap-4 mb-10 pb-10 border-b border-white/10">
                {[
                  { value: "50K+", label: "Families served" },
                  { value: "2018", label: "Sourcing since" },
                  { value: "100%", label: "Lab tested" },
                  { value: "Zero", label: "Middlemen" },
                ].map((s) => (
                  <div key={s.label}>
                    <p className="text-xl sm:text-2xl font-black text-terracotta leading-none mb-1 tabular-nums">{s.value}</p>
                    <p className="text-white/35 text-[11px] leading-snug">{s.label}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link href="/shop">
                  <Button className="group/btn bg-terracotta hover:bg-terracotta/85 h-12 px-7 text-sm font-semibold rounded-2xl gap-2.5 shadow-xl shadow-terracotta/25 hover:shadow-terracotta/40 hover:scale-[1.02] transition-all duration-200">
                    Shop Now <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-0.5 transition-transform duration-200" />
                  </Button>
                </Link>
                <Link href="#story">
                  <Button variant="outline" className="h-12 px-7 text-sm font-semibold rounded-2xl border-white/18 bg-white/5 text-white hover:bg-white/12 hover:border-white/28 transition-all duration-200">
                    Read Our Story
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right — video card */}
            <div className="relative">
              {/* Glow behind card */}
              <div className="absolute -inset-4 bg-terracotta/10 rounded-3xl blur-2xl pointer-events-none" />

              {/* Label */}
              <div className="flex items-center gap-3 mb-3 relative z-10">
                <div className="h-px w-6 bg-terracotta/50" />
                <p className="text-terracotta/70 text-[10px] font-bold tracking-[0.2em] uppercase">Behind The Brand</p>
                <div className="h-px flex-1 bg-white/8" />
                <p className="text-white/20 text-[10px] hidden sm:block">A look inside our farms &amp; labs</p>
              </div>

              {/* Video */}
              <div className="relative w-full aspect-video rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/12 group z-10">
                <VideoPlayer src="/video.mp4" className="w-full h-full" />
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent pointer-events-none flex flex-col justify-end p-5 sm:p-7">
                  <p className="text-white/45 text-[10px] font-bold tracking-[0.18em] uppercase mb-1.5">Harvested from</p>
                  <p className="text-white text-xl sm:text-2xl font-bold italic leading-snug">
                    the valleys of Kashmir
                  </p>
                </div>
              </div>

              {/* Caption tags */}
              <div className="flex items-center gap-3 mt-3 relative z-10">
                {["📍 Kashmir Valley", "🔬 Quality Lab", "🤝 Our Farmers"].map((tag) => (
                  <span key={tag} className="text-white/22 text-[10px]">{tag}</span>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── Our Story timeline ───────────────────────────────────────────── */}
      <section id="story" className="py-24 sm:py-28 relative overflow-hidden" style={{ background: "linear-gradient(160deg, #fdf6ee 0%, #f5ede0 50%, #fdf6ee 100%)" }}>
        {/* Decorative background elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-terracotta/5 rounded-full blur-[80px]" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gold/6 rounded-full blur-[80px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-earth/3 rounded-full blur-[120px]" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          {/* Section header */}
          <div className="text-center mb-16 sm:mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-terracotta/10 border border-terracotta/20 mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
              <span className="text-terracotta text-[11px] font-bold tracking-[0.18em] uppercase">The Journey</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-walnut tracking-tight mb-4">Our Story</h2>
            <p className="text-earth/60 text-base sm:text-lg max-w-lg mx-auto leading-relaxed">
              Five years, one obsession — food you can actually trust.
            </p>
          </div>

          {/* Timeline */}
          <div className="max-w-3xl mx-auto">
            {timeline.map((event, i) => (
              <div key={event.year} className="relative flex gap-6 sm:gap-10 group">
                {/* Left column: connector + node */}
                <div className="flex flex-col items-center shrink-0 w-16 sm:w-20">
                  {/* Year badge */}
                  <div className="relative z-10">
                    <div className="h-14 w-14 rounded-2xl bg-walnut shadow-xl shadow-walnut/20 flex items-center justify-center text-2xl ring-4 ring-cream/80 group-hover:scale-105 transition-transform duration-300">
                      {event.emoji}
                    </div>
                  </div>
                  {/* Connector line */}
                  {i < timeline.length - 1 && (
                    <div className="flex-1 w-px bg-gradient-to-b from-earth/30 to-earth/10 my-3" />
                  )}
                </div>

                {/* Right column: content card */}
                <div className={`flex-1 ${i < timeline.length - 1 ? "pb-12" : "pb-0"}`}>
                  <div className="group/card relative bg-white/70 backdrop-blur-sm border border-earth/10 rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-xl hover:shadow-earth/8 hover:border-terracotta/20 transition-all duration-400 overflow-hidden">
                    {/* Hover shimmer */}
                    <div className="absolute inset-0 bg-gradient-to-br from-terracotta/0 to-terracotta/0 group-hover/card:from-terracotta/3 group-hover/card:to-transparent transition-all duration-500 pointer-events-none rounded-3xl" />

                    {/* Year pill + title row */}
                    <div className="flex items-center gap-3 mb-3">
                      <span className="inline-flex items-center gap-1.5 bg-terracotta/10 text-terracotta text-xs font-black px-3 py-1 rounded-full tracking-wide">
                        <span className="h-1 w-1 rounded-full bg-terracotta" />
                        {event.year}
                      </span>
                      {i === timeline.length - 1 && (
                        <span className="inline-flex items-center gap-1 bg-gold/15 text-gold text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide">
                          ✦ Today
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg sm:text-xl font-extrabold text-walnut mb-3 leading-snug">{event.title}</h3>
                    <p className="text-earth/65 leading-relaxed text-sm sm:text-base">{event.body}</p>

                    {/* Bottom accent line */}
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-terracotta/0 to-transparent group-hover/card:via-terracotta/30 transition-all duration-500 rounded-b-3xl" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Values ───────────────────────────────────────────────────────── */}
      <section className="py-24 sm:py-28 bg-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-terracotta/4 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-gold/4 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-terracotta/8 border border-terracotta/15 mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
              <span className="text-terracotta text-[11px] font-bold tracking-[0.18em] uppercase">What We Stand For</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-walnut tracking-tight mb-4">Our Four Promises</h2>
            <p className="text-earth/55 text-base max-w-md mx-auto">Non-negotiable principles behind every product we sell.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map((v, idx) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="group relative p-7 rounded-3xl border border-earth/8 hover:border-terracotta/25 hover:shadow-2xl hover:shadow-earth/8 hover:-translate-y-1.5 transition-all duration-350 bg-white overflow-hidden">
                  {/* Corner number */}
                  <span className="absolute top-5 right-5 text-[11px] font-black text-earth/15 tabular-nums">0{idx + 1}</span>
                  {/* Hover gradient */}
                  <div className="absolute inset-0 bg-gradient-to-br from-terracotta/0 to-terracotta/0 group-hover:from-terracotta/3 group-hover:to-transparent transition-all duration-400 pointer-events-none rounded-3xl" />

                  <div className={`h-13 w-13 rounded-2xl ${v.color} flex items-center justify-center mb-5 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 shadow-sm`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-extrabold text-walnut mb-2.5 text-base">{v.title}</h3>
                  <p className="text-sm text-earth/60 leading-relaxed">{v.body}</p>

                  {/* Bottom accent */}
                  <div className="absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-terracotta/0 to-transparent group-hover:via-terracotta/40 transition-all duration-400" />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Quality process ──────────────────────────────────────────────── */}
      <section className="py-24 sm:py-28 bg-walnut text-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-terracotta/10 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gold/6 rounded-full blur-[100px]" />
          <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        </div>
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/8 border border-white/12 mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta animate-pulse" />
              <span className="text-white/70 text-[11px] font-bold tracking-[0.18em] uppercase">How We Do It</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">The 6-Step Quality Journey</h2>
            <p className="text-white/45 text-base max-w-md mx-auto">From a seed in the ground to your hands.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {qualitySteps.map((s, idx) => {
              const Icon = s.icon;
              return (
                <div key={s.step} className="group relative flex gap-5 p-6 rounded-3xl bg-white/5 border border-white/8 hover:bg-white/10 hover:border-white/18 hover:-translate-y-1 transition-all duration-300 overflow-hidden">
                  {/* Step number watermark */}
                  <span className="absolute top-4 right-5 text-5xl font-black text-white/4 tabular-nums leading-none select-none">{s.step}</span>

                  <div className="shrink-0">
                    <div className="h-11 w-11 rounded-2xl bg-terracotta/20 border border-terracotta/30 flex items-center justify-center group-hover:bg-terracotta/30 group-hover:border-terracotta/50 transition-all duration-300">
                      <Icon className="h-5 w-5 text-terracotta" />
                    </div>
                  </div>
                  <div className="relative z-10">
                    <p className="text-[10px] font-black text-terracotta mb-1 tracking-[0.15em] uppercase">Step {s.step}</p>
                    <p className="font-extrabold text-white mb-1.5 text-base">{s.title}</p>
                    <p className="text-sm text-white/50 leading-relaxed">{s.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Lab testing highlight ─────────────────────────────────────────── */}
      <section className="py-24 sm:py-28 bg-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-0 w-80 h-80 bg-sage/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-terracotta/4 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sage/10 border border-sage/20 mb-6">
                <span className="h-1.5 w-1.5 rounded-full bg-sage" />
                <span className="text-sage text-[11px] font-bold tracking-[0.18em] uppercase">Science-Backed</span>
              </div>
              <h2 className="text-4xl sm:text-5xl font-extrabold text-walnut tracking-tight mb-5 leading-[1.08]">
                We Test Everything.<br />
                <span className="text-terracotta">Then We Test Again.</span>
              </h2>
              <p className="text-earth/60 mb-8 leading-relaxed text-sm sm:text-base max-w-lg">
                Dry fruits look the same whether they&apos;re safe or not. That&apos;s the problem.
                Aflatoxin contamination — linked to liver damage — is invisible to the eye and tasteless.
                We don&apos;t trust appearances. Every batch goes to a NABL-accredited lab before it
                ever enters our warehouse.
              </p>
              <div className="space-y-2.5 mb-8">
                {[
                  { test: "Aflatoxin B1, B2, G1, G2", detail: "Fungal toxin screening" },
                  { test: "Moisture Content",          detail: "Prevents mould & extends shelf life" },
                  { test: "Pesticide Residues",        detail: "400+ compound multi-residue screen" },
                  { test: "Microbial Contamination",   detail: "E.coli, Salmonella, Total Plate Count" },
                  { test: "Nutritional Profiling",     detail: "Protein, fat, fibre, mineral content" },
                ].map(item => (
                  <div key={item.test} className="group/row flex items-start gap-3 px-4 py-3 rounded-xl hover:bg-sage/5 transition-colors duration-200">
                    <CheckCircle2 className="h-5 w-5 text-sage shrink-0 mt-0.5" />
                    <div>
                      <span className="text-sm font-bold text-walnut">{item.test}</span>
                      <span className="text-sm text-earth/50"> — {item.detail}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-4 p-5 rounded-2xl bg-sage/8 border border-sage/20">
                <div className="h-12 w-12 rounded-2xl bg-sage/15 border border-sage/25 flex items-center justify-center text-2xl shrink-0">📱</div>
                <p className="text-sm text-walnut leading-snug">
                  <span className="font-extrabold block mb-0.5">Scan the QR on every pack</span>
                  <span className="text-earth/60">View the actual lab report for that exact batch. Always.</span>
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { emoji: "🔬", label: "NABL Accredited Labs",    sub: "Government certified",        accent: true },
                { emoji: "📊", label: "500+ Tests Per Year",     sub: "Every batch, no exceptions",  accent: false },
                { emoji: "📱", label: "QR Linked Reports",       sub: "Scannable on every pack",     accent: false },
                { emoji: "✅", label: "0 Recalls Since Launch",  sub: "Consistent clean results",    accent: false },
              ].map(card => (
                <div key={card.label} className={`group relative p-6 rounded-3xl border text-center hover:-translate-y-1 hover:shadow-xl transition-all duration-300 overflow-hidden ${card.accent ? "bg-gradient-to-br from-sage/12 to-sage/5 border-sage/25 hover:border-sage/40 hover:shadow-sage/10" : "bg-gradient-to-br from-earth/5 to-transparent border-earth/10 hover:border-earth/20 hover:shadow-earth/8"}`}>
                  <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 text-3xl ${card.accent ? "bg-sage/15 border border-sage/25" : "bg-earth/8 border border-earth/12"}`}>
                    {card.emoji}
                  </div>
                  <p className="font-extrabold text-walnut text-sm mb-1">{card.label}</p>
                  <p className="text-xs text-earth/50">{card.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Sourcing map ─────────────────────────────────────────────────── */}
      <section className="py-24 sm:py-28 relative overflow-hidden" style={{ background: "linear-gradient(160deg, #fdf6ee 0%, #f5ede0 50%, #fdf6ee 100%)" }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-terracotta/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-earth/5 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-earth/10 border border-earth/20 mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-earth" />
              <span className="text-earth text-[11px] font-bold tracking-[0.18em] uppercase">Where It Comes From</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-walnut tracking-tight mb-4">
              Rooted in Jammu & Kashmir.
            </h2>
            <p className="text-earth/55 text-base max-w-md mx-auto">
              Every valley, every farm — sourced directly from the region that does it best.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sourcingRegions.map(r => (
              <div key={r.region} className="group relative bg-white rounded-3xl border border-earth/8 p-6 hover:shadow-xl hover:shadow-earth/8 hover:border-terracotta/20 hover:-translate-y-1 transition-all duration-300 overflow-hidden">
                {/* Hover shimmer */}
                <div className="absolute inset-0 bg-gradient-to-br from-terracotta/0 to-terracotta/0 group-hover:from-terracotta/3 group-hover:to-transparent transition-all duration-400 pointer-events-none rounded-3xl" />

                <div className="flex items-start gap-4 relative z-10">
                  <div className="h-14 w-14 rounded-2xl bg-earth/6 border border-earth/10 flex items-center justify-center text-3xl shrink-0 group-hover:bg-terracotta/8 group-hover:border-terracotta/15 transition-all duration-300">
                    {r.flag}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-2">
                      <MapPin className="h-3.5 w-3.5 text-terracotta shrink-0" />
                      <h3 className="font-extrabold text-walnut text-sm truncate">{r.region}</h3>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {r.products.map(p => (
                        <span key={p} className="text-[11px] bg-terracotta/8 text-terracotta px-2.5 py-0.5 rounded-full font-bold border border-terracotta/12">
                          {p}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-1 w-1 rounded-full bg-earth/30" />
                      <p className="text-xs text-earth/45 font-medium">{r.note}</p>
                    </div>
                  </div>
                </div>
                {/* Bottom accent */}
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-terracotta/0 to-transparent group-hover:via-terracotta/30 transition-all duration-400 rounded-b-3xl" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Certifications ───────────────────────────────────────────────── */}
      <section className="py-24 sm:py-28 bg-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-80 h-80 bg-sage/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-gold/4 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sage/10 border border-sage/20 mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-sage" />
              <span className="text-sage text-[11px] font-bold tracking-[0.18em] uppercase">Certifications</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-walnut tracking-tight mb-4">Recognised & Certified</h2>
            <p className="text-earth/55 text-base max-w-md mx-auto">Compliance isn&apos;t optional — it&apos;s the floor, not the ceiling.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {certifications.map(cert => (
              <div key={cert.name} className="group relative flex flex-col items-center text-center gap-4 p-7 rounded-3xl border border-earth/8 hover:border-sage/30 hover:shadow-xl hover:shadow-sage/8 hover:-translate-y-1 transition-all duration-300 bg-white overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-sage/0 to-sage/0 group-hover:from-sage/4 group-hover:to-transparent transition-all duration-400 pointer-events-none rounded-3xl" />
                <div className="h-16 w-16 rounded-2xl bg-earth/6 border border-earth/10 flex items-center justify-center text-3xl group-hover:bg-sage/10 group-hover:border-sage/20 transition-all duration-300 relative z-10">
                  {cert.emoji}
                </div>
                <div className="relative z-10">
                  <p className="font-extrabold text-walnut text-base mb-1">{cert.name}</p>
                  <p className="text-xs text-earth/50 leading-snug">{cert.desc}</p>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage/10 border border-sage/20 relative z-10">
                  <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                  <span className="text-[10px] font-bold text-sage tracking-wide">Verified</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────────── */}
      <section className="py-24 sm:py-28 relative overflow-hidden" style={{ background: "linear-gradient(160deg, #fdf6ee 0%, #f5ede0 50%, #fdf6ee 100%)" }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-terracotta/4 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/12 border border-gold/20 mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              <span className="text-gold text-[11px] font-bold tracking-[0.18em] uppercase">Real Customers</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-walnut tracking-tight mb-4">What People Say</h2>
            <p className="text-earth/55 text-base max-w-sm mx-auto">Unfiltered. Unsponsored. Just honest feedback.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {testimonials.map((t, idx) => (
              <div key={t.name} className={`group relative bg-white rounded-3xl border p-7 shadow-sm hover:shadow-xl hover:shadow-earth/8 hover:-translate-y-1.5 transition-all duration-350 overflow-hidden ${idx === 1 ? "border-terracotta/20 sm:-mt-4 sm:mb-4" : "border-earth/8"}`}>
                {/* Accent for middle card */}
                {idx === 1 && <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-terracotta/50 to-transparent" />}

                <div className="absolute top-5 right-5 opacity-10 group-hover:opacity-20 transition-opacity duration-300">
                  <Quote className="h-10 w-10 text-terracotta" />
                </div>

                {/* Stars */}
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-gold fill-gold" />
                  ))}
                </div>

                <p className="text-sm text-earth/65 leading-relaxed mb-6 relative z-10">&ldquo;{t.text}&rdquo;</p>

                <div className="flex items-center gap-3 pt-4 border-t border-earth/8">
                  <div className="h-9 w-9 rounded-full bg-terracotta/15 border border-terracotta/20 flex items-center justify-center text-sm font-black text-terracotta">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-walnut leading-none">{t.name}</p>
                    <p className="text-xs text-earth/45 mt-0.5">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Community & mission ──────────────────────────────────────────── */}
      <section className="py-24 sm:py-28 bg-walnut text-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-terracotta/10 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gold/6 rounded-full blur-[100px]" />
          <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        </div>
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center justify-center h-20 w-20 rounded-3xl bg-white/8 border border-white/12 text-5xl mb-8 mx-auto">🌱</div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/8 border border-white/12 mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
              <span className="text-white/60 text-[11px] font-bold tracking-[0.18em] uppercase">Beyond Business</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-5">Beyond Business</h2>
            <p className="text-white/55 text-base sm:text-lg leading-relaxed mb-10 max-w-2xl mx-auto">
              For every order placed, ₹2 goes into our Farmer Welfare Fund — supporting children&apos;s
              education in our partner farming communities. To date, the fund has supported
              <strong className="text-white font-extrabold"> 340 children</strong> across the valleys of Kashmir.
              Good food should do good in the world.
            </p>
            <div className="grid grid-cols-3 gap-4 mb-10 max-w-lg mx-auto">
              {[
                { value: "₹14L+", label: "Fund Contributed" },
                { value: "340",   label: "Children Supported" },
                { value: "10",    label: "Farm Communities" },
              ].map(s => (
                <div key={s.label} className="relative p-5 rounded-2xl bg-white/6 border border-white/10 text-center hover:bg-white/10 hover:border-white/18 transition-all duration-300">
                  <p className="text-2xl sm:text-3xl font-black text-terracotta leading-none mb-1.5">{s.value}</p>
                  <p className="text-xs text-white/45 leading-snug">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/6 border border-white/10 text-sm text-white/40">
              <Users className="h-4 w-4" />
              <span>Impact report published annually</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────── */}
      <section className="py-24 sm:py-28 bg-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-terracotta/4 rounded-full blur-[100px]" />
        </div>
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center justify-center h-20 w-20 rounded-3xl bg-terracotta/8 border border-terracotta/15 text-5xl mb-8 mx-auto">🥜</div>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-walnut tracking-tight mb-5">
              Taste the Difference
            </h2>
            <p className="text-earth/55 text-base sm:text-lg mb-10 max-w-md mx-auto leading-relaxed">
              Don&apos;t take our word for it. Order your first batch, scan the lab report QR,
              and taste the difference that honest sourcing makes.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/shop">
                <Button className="group/btn bg-terracotta hover:bg-terracotta/85 text-white h-13 px-8 text-base font-semibold rounded-2xl gap-2.5 shadow-xl shadow-terracotta/25 hover:shadow-terracotta/40 hover:scale-[1.02] transition-all duration-200">
                  Shop Bestsellers
                  <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-0.5 transition-transform duration-200" />
                </Button>
              </Link>
              <Link href="/support">
                <Button variant="outline" className="h-13 px-8 text-base font-semibold rounded-2xl border-earth/20 text-walnut hover:bg-earth/5 hover:border-earth/30 transition-all duration-200">
                  Ask Us Anything
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
