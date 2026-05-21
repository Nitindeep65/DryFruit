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
  title: "Our Story – ValleyNuts | From Kashmir Valleys to Your Kitchen",
  description:
    "The story behind ValleyNuts — a passion for honest food, transparent sourcing, and bringing the finest nuts and dried fruits from Kashmir, California & beyond directly to your table.",
  alternates: { canonical: "https://www.valleynuts.shop/why-us" },
  openGraph: {
    title: "Our Story | ValleyNuts",
    description:
      "From a Kashmir road trip to 50,000+ happy customers — the story of ValleyNuts.",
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
    body: "After two years building farm partnerships and getting FSSAI certification, ValleyNuts launched online with just three SKUs — Kashmiri Walnuts, California Almonds, and Whole Cashews. The first 100 orders were packed by hand in Arjun's apartment. Every single customer got a handwritten thank-you note.",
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
    title: "10 Farming Communities",
    body: "We formalised long-term contracts with 10 farming communities across Kashmir, Goa, Rajasthan, and international partners in California, Turkey, and Afghanistan. Fixed annual pricing means farmers can plan ahead; we get consistent quality. No middlemen, no auctions.",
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
  { flag: "🇮🇳", region: "Kashmir Valley, India",  products: ["Walnuts", "Saffron", "Dried Apricots"], note: "Partnered since 2018" },
  { flag: "🇺🇸", region: "California, USA",         products: ["Almonds", "Pistachios"],               note: "Partnered since 2019" },
  { flag: "🇮🇳", region: "Goa, India",              products: ["Cashews"],                             note: "Partnered since 2020" },
  { flag: "🇮🇳", region: "Rajasthan, India",        products: ["Medjool Dates", "Dried Figs"],         note: "Partnered since 2021" },
  { flag: "🇹🇷", region: "Aegean, Turkey",           products: ["Anjeer (Figs)", "Sultanas"],           note: "Partnered since 2021" },
  { flag: "🇦🇫", region: "Kandahar, Afghanistan",   products: ["Black Raisins", "Pine Nuts"],          note: "Partnered since 2022" },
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
  return (
    <div className="flex flex-col">

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="bg-walnut text-white py-20 sm:py-28 relative overflow-hidden">
        {/* Ambient blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 right-0 w-[480px] h-[480px] bg-terracotta/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-gold/8 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-5xl">
            {/* Eyebrow */}
            <div className="flex items-center gap-3 mb-7">
              <div className="flex items-center gap-1.5">
                <span className="h-px w-6 bg-terracotta/70" />
                <span className="h-px w-3 bg-terracotta/35" />
              </div>
              <span className="text-terracotta/80 text-xs font-bold tracking-[0.2em] uppercase">Est. 2020 · Our Story</span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.03] tracking-tight mb-7">
              From Kashmir&apos;s<br />
              Valleys to Your<br />
              <span className="text-terracotta">Kitchen.</span>
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-white/55 leading-relaxed max-w-2xl mb-10">
              ValleyNuts started with a single walnut cracked open on a mountain road.
              Today we connect 50,000+ families with the finest lab-tested dry fruits,
              directly from the farms that grow them.
            </p>

            {/* Inline stats */}
            <div className="flex flex-wrap gap-8 mb-10 pb-10 border-b border-white/10">
              {[
                { value: "50K+", label: "Families served" },
                { value: "2018", label: "Kashmir sourcing since" },
                { value: "100%", label: "Lab tested" },
                { value: "Zero", label: "Middlemen" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-2xl sm:text-3xl font-black text-terracotta leading-none">{s.value}</p>
                  <p className="text-white/40 text-xs mt-1 tracking-wide">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/shop">
                <Button className="bg-terracotta hover:bg-terracotta/90 h-12 px-8 text-sm font-semibold rounded-xl gap-2 shadow-lg shadow-terracotta/20">
                  Shop Now <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="#story">
                <Button variant="outline" className="h-12 px-8 text-sm font-semibold rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10">
                  Read Our Story
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Video ─────────────────────────────────────────────────────────── */}
      <section className="bg-walnut pb-16 sm:pb-20 lg:pb-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">

          {/* Label row */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="h-px w-8 bg-terracotta/60" />
              <p className="text-terracotta/80 text-xs font-bold tracking-[0.18em] uppercase">Behind The Brand</p>
            </div>
            <p className="text-white/25 text-xs hidden sm:block tracking-wide">
              A look inside our farms, labs &amp; team
            </p>
          </div>

          {/* Video card */}
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 group">
            <VideoPlayer src="/video.mp4" className="w-full h-full" />

            {/* Overlay text — visible before play */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none flex flex-col justify-end p-6 sm:p-8 lg:p-10">
              <p className="text-white/50 text-xs font-semibold tracking-widest uppercase mb-2">Harvested from</p>
              <p className="text-white text-2xl sm:text-3xl lg:text-4xl font-bold italic leading-snug">
                from the valleys of Kashmir
              </p>
            </div>
          </div>

          {/* Caption strip */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-4">
              {["📍 Kashmir Valley", "🔬 Pune Quality Lab", "🤝 Our Farmers"].map((tag) => (
                <span key={tag} className="text-white/25 text-[11px] hidden sm:block">{tag}</span>
              ))}
            </div>
            <p className="text-white/20 text-[11px] tracking-wide">© ValleyNuts · All rights reserved</p>
          </div>

        </div>
      </section>

      {/* ── Our Story timeline ───────────────────────────────────────────── */}
      <section id="story" className="py-20 bg-cream/40">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <Badge className="bg-earth/15 text-earth border-earth/20 mb-4">The Journey</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-walnut">Our Story</h2>
            <p className="text-muted-foreground mt-2 max-w-xl mx-auto">
              Five years, one obsession — food you can actually trust.
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-0">
            {timeline.map((event, i) => (
              <div key={event.year} className="flex gap-6 sm:gap-8">
                <div className="flex flex-col items-center shrink-0 w-14 sm:w-16">
                  <div className="h-12 w-12 rounded-2xl bg-walnut text-white flex items-center justify-center text-xl shadow-lg">
                    {event.emoji}
                  </div>
                  {i < timeline.length - 1 && (
                    <div className="flex-1 w-px bg-earth/20 my-2" />
                  )}
                </div>
                <div className={`pb-10 ${i === timeline.length - 1 ? "pb-0" : ""}`}>
                  <div className="inline-block bg-terracotta/10 text-terracotta text-xs font-bold px-2.5 py-1 rounded-full mb-2">
                    {event.year}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-walnut mb-2">{event.title}</h3>
                  <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">{event.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Values ───────────────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <Badge className="bg-terracotta/10 text-terracotta border-terracotta/20 mb-4">What We Stand For</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-walnut">Our Four Promises</h2>
            <p className="text-muted-foreground mt-2">Non-negotiable principles behind every product we sell.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map(v => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="group p-6 rounded-2xl border border-earth/10 hover:border-terracotta/20 hover:shadow-lg transition-all duration-300 bg-white">
                  <div className={`h-12 w-12 rounded-xl ${v.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-walnut mb-2">{v.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{v.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Quality process ──────────────────────────────────────────────── */}
      <section className="py-20 bg-walnut text-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <Badge className="bg-white/10 text-white/80 border-white/10 mb-4">How We Do It</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold">The 6-Step Quality Journey</h2>
            <p className="text-white/60 mt-2">From a seed in the ground to your hands.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {qualitySteps.map(s => {
              const Icon = s.icon;
              return (
                <div key={s.step} className="flex gap-4 p-5 rounded-2xl bg-white/5 border border-white/8 hover:bg-white/10 transition-colors">
                  <div className="shrink-0">
                    <div className="h-10 w-10 rounded-xl bg-terracotta/20 flex items-center justify-center">
                      <Icon className="h-5 w-5 text-terracotta" />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-terracotta mb-0.5">STEP {s.step}</p>
                    <p className="font-bold text-white mb-1">{s.title}</p>
                    <p className="text-sm text-white/60">{s.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Lab testing highlight ─────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="bg-sage/10 text-sage border-sage/20 mb-5">Science-Backed</Badge>
              <h2 className="text-3xl sm:text-4xl font-bold text-walnut mb-4">
                We Test Everything.<br />
                <span className="text-terracotta">Then We Test Again.</span>
              </h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Dry fruits look the same whether they&apos;re safe or not. That&apos;s the problem.
                Aflatoxin contamination — linked to liver damage — is invisible to the eye and tasteless.
                We don&apos;t trust appearances. Every batch we source goes to a NABL-accredited lab before it
                ever enters our warehouse.
              </p>
              <div className="space-y-3">
                {[
                  { test: "Aflatoxin B1, B2, G1, G2", detail: "Fungal toxin screening" },
                  { test: "Moisture Content",          detail: "Prevents mould & extends shelf life" },
                  { test: "Pesticide Residues",        detail: "400+ compound multi-residue screen" },
                  { test: "Microbial Contamination",   detail: "E.coli, Salmonella, Total Plate Count" },
                  { test: "Nutritional Profiling",     detail: "Protein, fat, fibre, mineral content" },
                ].map(item => (
                  <div key={item.test} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-sage shrink-0 mt-0.5" />
                    <div>
                      <span className="text-sm font-semibold text-walnut">{item.test}</span>
                      <span className="text-sm text-muted-foreground"> — {item.detail}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8 p-4 rounded-xl bg-sage/8 border border-sage/20 flex items-center gap-3">
                <span className="text-2xl">📱</span>
                <p className="text-sm text-walnut">
                  <span className="font-bold">Scan the QR on every pack</span> to view the actual lab report
                  for that exact batch. Always.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { emoji: "🔬", label: "NABL Accredited Labs",    sub: "Government certified" },
                { emoji: "📊", label: "500+ Tests Per Year",     sub: "Every batch, no exceptions" },
                { emoji: "📱", label: "QR Linked Reports",       sub: "Scannable on every pack" },
                { emoji: "✅", label: "0 Recalls Since Launch",  sub: "Consistent clean results" },
              ].map(card => (
                <div key={card.label} className="p-5 rounded-2xl bg-muted/40 border border-earth/10 text-center">
                  <div className="text-3xl mb-2">{card.emoji}</div>
                  <p className="font-bold text-walnut text-sm">{card.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{card.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Sourcing map ─────────────────────────────────────────────────── */}
      <section className="py-20 bg-cream/40">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <Badge className="bg-earth/15 text-earth border-earth/20 mb-4">Where It Comes From</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-walnut">
              6 Countries. 10 Farm Partnerships.
            </h2>
            <p className="text-muted-foreground mt-2">
              We go to the source — no auctions, no middlemen, no surprises.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {sourcingRegions.map(r => (
              <div key={r.region} className="bg-white rounded-2xl border border-earth/10 p-5 hover:shadow-md transition-shadow group">
                <div className="flex items-start gap-4">
                  <span className="text-3xl">{r.flag}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <MapPin className="h-3.5 w-3.5 text-terracotta shrink-0" />
                      <h3 className="font-bold text-walnut text-sm truncate">{r.region}</h3>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {r.products.map(p => (
                        <span key={p} className="text-xs bg-terracotta/8 text-terracotta px-2 py-0.5 rounded-full font-medium">
                          {p}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">{r.note}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Certifications ───────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <Badge className="bg-sage/10 text-sage border-sage/20 mb-4">Certifications</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-walnut">Recognised & Certified</h2>
            <p className="text-muted-foreground mt-2">Compliance isn&apos;t optional — it&apos;s the floor, not the ceiling.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {certifications.map(cert => (
              <div key={cert.name} className="flex items-center gap-4 p-5 rounded-2xl border border-earth/10 hover:border-sage/30 hover:shadow-md transition-all bg-white">
                <div className="text-3xl shrink-0">{cert.emoji}</div>
                <div>
                  <p className="font-bold text-walnut">{cert.name}</p>
                  <p className="text-xs text-muted-foreground">{cert.desc}</p>
                </div>
                <CheckCircle2 className="h-5 w-5 text-sage ml-auto shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────────── */}
      <section className="py-20 bg-walnut/5">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <Badge className="bg-gold/10 text-gold border-gold/20 mb-4">Real Customers</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-walnut">What People Say</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map(t => (
              <div key={t.name} className="bg-white rounded-2xl border border-earth/10 p-6 shadow-sm">
                <Quote className="h-6 w-6 text-terracotta/30 mb-3" />
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-walnut">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.location}</p>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: t.stars }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 text-gold fill-gold" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Community & mission ──────────────────────────────────────────── */}
      <section className="py-20 bg-earth text-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center">
            <div className="text-5xl mb-6">🌱</div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Beyond Business</h2>
            <p className="text-white/70 text-lg leading-relaxed mb-8">
              For every order placed, ₹2 goes into our Farmer Welfare Fund — supporting children&apos;s
              education in our partner farming communities. To date, the fund has supported
              <strong className="text-white"> 340 children</strong> across Kashmir and Goa.
              Good food should do good in the world.
            </p>
            <div className="grid grid-cols-3 gap-6 mb-10">
              {[
                { value: "₹14L+", label: "Fund Contributed" },
                { value: "340",   label: "Children Supported" },
                { value: "10",    label: "Farm Communities" },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <p className="text-2xl sm:text-3xl font-bold text-terracotta">{s.value}</p>
                  <p className="text-sm text-white/60">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-2 text-sm text-white/50">
              <Users className="h-4 w-4" />
              <span>Impact report published annually</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center">
            <span className="text-5xl block mb-6">🥜</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-walnut mb-4">
              Taste the Difference
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              Don&apos;t take our word for it. Order your first batch, scan the lab report QR,
              and taste the difference that honest sourcing makes.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/shop">
                <Button className="bg-terracotta hover:bg-terracotta/90 h-12 px-8 text-base font-semibold rounded-xl gap-2">
                  Shop Bestsellers <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/support">
                <Button variant="outline" className="h-12 px-8 text-base font-semibold rounded-xl border-earth/20">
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
