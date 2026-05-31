import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dumbbell, Heart, Scale, Baby, Zap, ArrowRight,
  CheckCircle2, Flame, Wheat, Droplets, Leaf,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Kashmiri Dry Fruits Nutrition Guide – Health Benefits & Wellness Tips",
  description:
    "Science-backed nutrition guide for Kashmiri dry fruits. Discover the health benefits of Mamra almonds, Kashmiri walnuts, saffron, apricots & more. Compare calories, protein & fats. Shop by health goal.",
  alternates: { canonical: "https://www.valleynuts.shop/nutrition" },
  openGraph: {
    title: "Kashmiri Dry Fruits Nutrition & Wellness Guide | ValleyNuts",
    description:
      "Health benefits of Kashmiri Mamra almonds, walnuts, saffron & apricots. Find the best J&K dry fruits for fitness, heart health, weight management & kids.",
    url: "https://www.valleynuts.shop/nutrition",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

const quickStats = [
  { emoji: "💪", value: "21g", label: "Protein per 100g (Almonds)" },
  { emoji: "🫀", value: "65g", label: "Healthy fats (Walnuts)" },
  { emoji: "🌿", value: "13g", label: "Fiber per 100g (Almonds)" },
  { emoji: "⚡", value: "30g", label: "Ideal daily serving" },
];

const nutritionGuides = [
  {
    icon: Dumbbell,
    color: "bg-blue-50 text-blue-600 border-blue-100",
    accent: "bg-blue-600",
    title: "Fitness & Muscle",
    description: "High-protein nuts for gym-goers and athletes",
    products: ["Almonds", "Pistachios", "Trail Mix"],
    tips: [
      "30g almonds post-workout for protein recovery",
      "Trail mixes provide sustained energy",
      "Walnuts reduce exercise-induced inflammation",
    ],
  },
  {
    icon: Heart,
    color: "bg-red-50 text-red-500 border-red-100",
    accent: "bg-red-500",
    title: "Heart Health",
    description: "Omega-3 rich options for cardiovascular wellness",
    products: ["Walnuts", "Almonds", "Flax Seeds"],
    tips: [
      "30g walnuts daily improves heart health markers",
      "Almonds help reduce LDL cholesterol",
      "Seeds provide essential fatty acids",
    ],
  },
  {
    icon: Scale,
    color: "bg-emerald-50 text-emerald-600 border-emerald-100",
    accent: "bg-emerald-500",
    title: "Weight Management",
    description: "High-fiber options for mindful, satisfying snacking",
    products: ["Figs", "Raisins", "Pumpkin Seeds"],
    tips: [
      "Figs satisfy sweet cravings naturally",
      "Seeds add volume and fiber to meals",
      "Stick to 30g servings for calorie control",
    ],
  },
  {
    icon: Baby,
    color: "bg-amber-50 text-amber-600 border-amber-100",
    accent: "bg-amber-500",
    title: "Kids Nutrition",
    description: "Healthy snacks growing children will love",
    products: ["Dates", "Raisins", "Mixed Nuts"],
    tips: [
      "Dates are nature's candy — sweet and nutritious",
      "Mix chopped nuts into porridge or yogurt",
      "Trail mixes make great tiffin box additions",
    ],
  },
];

const nutritionTable = [
  { name: "Almonds",    emoji: "🥜", calories: 579, protein: 21,  fats: 50,  carbs: 22, fiber: 13, keyBenefit: "Vitamin E · Protein",    tag: "High Protein" },
  { name: "Walnuts",    emoji: "🌰", calories: 654, protein: 15,  fats: 65,  carbs: 14, fiber: 7,  keyBenefit: "Omega-3 fatty acids",     tag: "Heart Health" },
  { name: "Cashews",    emoji: "🦷", calories: 553, protein: 18,  fats: 44,  carbs: 30, fiber: 3,  keyBenefit: "Magnesium · Iron",        tag: "Minerals" },
  { name: "Pistachios", emoji: "💚", calories: 560, protein: 20,  fats: 45,  carbs: 28, fiber: 10, keyBenefit: "Lutein · Antioxidants",   tag: "Antioxidants" },
  { name: "Dates",      emoji: "🟤", calories: 282, protein: 2.5, fats: 0.4, carbs: 75, fiber: 8,  keyBenefit: "Potassium · Fiber",       tag: "Energy" },
  { name: "Figs",       emoji: "🫐", calories: 249, protein: 3.3, fats: 0.9, carbs: 64, fiber: 10, keyBenefit: "Calcium · Iron",          tag: "Bone Health" },
];

const portions = [
  { emoji: "🥜", name: "Almonds", count: "~23 nuts", cal: "174 kcal", protein: "6g protein", color: "border-amber-200 bg-amber-50" },
  { emoji: "🌰", name: "Walnuts", count: "~7 halves", cal: "196 kcal", protein: "5g protein", color: "border-orange-200 bg-orange-50" },
  { emoji: "🟤", name: "Dates",   count: "~2–3 pieces", cal: "85 kcal",  protein: "Natural sugars", color: "border-red-200 bg-red-50" },
  { emoji: "💚", name: "Cashews", count: "~18 nuts",  cal: "166 kcal", protein: "5g protein", color: "border-emerald-200 bg-emerald-50" },
];

const mealIdeas = [
  {
    time: "Morning",
    emoji: "☀️",
    bg: "bg-amber-50 border-amber-100",
    accent: "text-amber-700",
    ideas: [
      "Top oatmeal with slivered almonds",
      "Blend dates into your smoothie",
      "Mix walnuts into yogurt parfait",
      "Sprinkle seeds on avocado toast",
    ],
  },
  {
    time: "Afternoon",
    emoji: "🌤",
    bg: "bg-sky-50 border-sky-100",
    accent: "text-sky-700",
    ideas: [
      "Keep a trail mix at your desk",
      "Pair Medjool dates with almond butter",
      "Make energy balls with figs & oats",
      "Cashew hummus with veggie sticks",
    ],
  },
  {
    time: "Evening",
    emoji: "🌙",
    bg: "bg-indigo-50 border-indigo-100",
    accent: "text-indigo-700",
    ideas: [
      "Garnish salads with candied walnuts",
      "Add raisins to biryani or pulao",
      "Blend cashews into creamy curries",
      "Stuff Medjool dates with pistachios",
    ],
  },
];

export default function NutritionPage() {
  return (
    <div className="flex flex-col bg-white">

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="bg-walnut text-white py-20 sm:py-28">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-3xl">
            <p className="text-terracotta text-sm font-semibold tracking-widest uppercase mb-4">
              Science-backed · Lab Tested
            </p>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight mb-6">
              Eat Smart.<br />
              <span className="text-terracotta">Live Better.</span>
            </h1>
            <p className="text-lg sm:text-xl text-white/60 leading-relaxed max-w-2xl mb-10">
              Every nut, seed, and dried fruit carries a different nutritional story.
              We break it down so you can build the diet that works for you.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/shop">
                <Button className="bg-terracotta hover:bg-terracotta/90 h-12 px-8 text-base font-semibold rounded-full gap-2">
                  Shop by Goal <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#compare">
                <Button variant="outline" className="h-12 px-8 text-base font-semibold rounded-full border-white/20 text-white hover:bg-white/10">
                  Compare Nutrition
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Quick Stats ───────────────────────────────────────────────── */}
      <section className="bg-terracotta">
        <div className="container mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {quickStats.map(s => (
              <div key={s.label} className="text-center text-white">
                <div className="text-2xl mb-1">{s.emoji}</div>
                <p className="text-2xl sm:text-3xl font-bold">{s.value}</p>
                <p className="text-xs sm:text-sm text-white/70 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Health Goals ──────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="mb-12">
            <p className="text-terracotta text-xs font-bold tracking-widest uppercase mb-2">Personalised for You</p>
            <h2 className="text-4xl font-bold text-walnut tracking-tight">Shop by Health Goal</h2>
            <p className="text-muted-foreground mt-2 max-w-xl">Find the exact dry fruits that support your lifestyle and wellness targets.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {nutritionGuides.map(guide => (
              <div key={guide.title} className={`rounded-2xl border p-6 hover:shadow-md transition-shadow ${guide.color.includes("blue") ? "border-blue-100" : guide.color.includes("red") ? "border-red-100" : guide.color.includes("emerald") ? "border-emerald-100" : "border-amber-100"}`}>
                <div className="flex items-start gap-4">
                  <div className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 border ${guide.color}`}>
                    <guide.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-walnut mb-0.5">{guide.title}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{guide.description}</p>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {guide.products.map(p => (
                        <span key={p} className="text-xs font-medium px-2.5 py-1 bg-muted rounded-full text-walnut">{p}</span>
                      ))}
                    </div>

                    <ul className="space-y-1.5">
                      {guide.tips.map(tip => (
                        <li key={tip} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="h-4 w-4 text-sage shrink-0 mt-0.5" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Nutrition Table ───────────────────────────────────────────── */}
      <section id="compare" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="mb-12">
            <p className="text-terracotta text-xs font-bold tracking-widest uppercase mb-2">Per 100g Serving</p>
            <h2 className="text-4xl font-bold text-walnut tracking-tight">Nutrition Comparison</h2>
            <p className="text-muted-foreground mt-2">All data sourced from USDA food database.</p>
          </div>

          {/* Cards layout */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {nutritionTable.map(item => (
              <div key={item.name} className="bg-white rounded-2xl p-5 border border-earth/8 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{item.emoji}</span>
                    <div>
                      <p className="font-bold text-walnut">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.keyBenefit}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-1 bg-terracotta/10 text-terracotta rounded-full">{item.tag}</span>
                </div>

                {/* Macro bars */}
                <div className="space-y-2.5">
                  {[
                    { label: "Calories", value: item.calories, max: 700, icon: Flame, color: "bg-orange-400" },
                    { label: "Protein",  value: item.protein,  max: 25,  icon: Dumbbell, color: "bg-blue-400" },
                    { label: "Fats",     value: item.fats,     max: 70,  icon: Droplets, color: "bg-yellow-400" },
                    { label: "Fiber",    value: item.fiber,    max: 15,  icon: Leaf, color: "bg-emerald-400" },
                  ].map(macro => (
                    <div key={macro.label}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                          <macro.icon className="h-3 w-3" />{macro.label}
                        </span>
                        <span className="text-xs font-bold text-walnut">{macro.value}{macro.label === "Calories" ? "" : "g"}</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${macro.color}`}
                          style={{ width: `${Math.min(100, (Number(macro.value) / macro.max) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Traditional table for desktop */}
          <div className="overflow-x-auto bg-white rounded-2xl border border-earth/8 shadow-sm hidden lg:block">
            <table className="w-full">
              <thead>
                <tr className="bg-walnut text-white">
                  <th className="px-5 py-4 text-left text-sm font-semibold rounded-tl-2xl">Product</th>
                  <th className="px-5 py-4 text-right text-sm font-semibold">Calories</th>
                  <th className="px-5 py-4 text-right text-sm font-semibold">Protein (g)</th>
                  <th className="px-5 py-4 text-right text-sm font-semibold">Fats (g)</th>
                  <th className="px-5 py-4 text-right text-sm font-semibold">Carbs (g)</th>
                  <th className="px-5 py-4 text-right text-sm font-semibold">Fiber (g)</th>
                  <th className="px-5 py-4 text-left text-sm font-semibold rounded-tr-2xl">Tag</th>
                </tr>
              </thead>
              <tbody>
                {nutritionTable.map((item, i) => (
                  <tr key={item.name} className={`border-t border-earth/6 ${i % 2 === 0 ? "bg-white" : "bg-muted/20"}`}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span>{item.emoji}</span>
                        <span className="font-semibold text-walnut text-sm">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right text-sm tabular-nums">{item.calories}</td>
                    <td className="px-5 py-3.5 text-right text-sm tabular-nums font-medium text-blue-600">{item.protein}</td>
                    <td className="px-5 py-3.5 text-right text-sm tabular-nums">{item.fats}</td>
                    <td className="px-5 py-3.5 text-right text-sm tabular-nums">{item.carbs}</td>
                    <td className="px-5 py-3.5 text-right text-sm tabular-nums font-medium text-emerald-600">{item.fiber}</td>
                    <td className="px-5 py-3.5">
                      <span className="text-[10px] font-bold px-2 py-1 bg-terracotta/10 text-terracotta rounded-full">{item.tag}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── Portion Guide ─────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-terracotta text-xs font-bold tracking-widest uppercase mb-2">Daily Serving</p>
              <h2 className="text-4xl font-bold text-walnut tracking-tight mb-4">The Perfect 30g</h2>
              <p className="text-muted-foreground leading-relaxed mb-8 max-w-md">
                Dry fruits are calorie-dense powerhouses. A 30g serving — about a small handful — gives you
                optimal nutrition without overdoing the calories. Here&apos;s what that looks like for popular nuts.
              </p>

              <div className="grid grid-cols-2 gap-3">
                {portions.map(p => (
                  <div key={p.name} className={`rounded-2xl border p-4 ${p.color}`}>
                    <span className="text-3xl block mb-2">{p.emoji}</span>
                    <p className="font-bold text-walnut text-sm">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.count}</p>
                    <div className="mt-2 pt-2 border-t border-black/5 flex justify-between">
                      <span className="text-xs font-bold text-walnut">{p.cal}</span>
                      <span className="text-xs text-muted-foreground">{p.protein}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual callout */}
            <div className="bg-walnut rounded-3xl p-10 text-center text-white">
              <div className="text-6xl mb-6">✋</div>
              <p className="text-5xl font-bold mb-2">30g</p>
              <p className="text-terracotta font-semibold text-lg mb-4">The Golden Serving</p>
              <p className="text-white/60 text-sm leading-relaxed max-w-xs mx-auto mb-8">
                A small handful. That&apos;s all you need daily to unlock the full nutritional benefits
                of any dry fruit — without the calorie overload.
              </p>
              <div className="grid grid-cols-3 gap-4 text-center border-t border-white/10 pt-6">
                {[["~174", "kcal"], ["~6g", "protein"], ["~3g", "fiber"]].map(([v, l]) => (
                  <div key={l}>
                    <p className="text-2xl font-bold text-terracotta">{v}</p>
                    <p className="text-xs text-white/50">{l}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Meal Ideas ────────────────────────────────────────────────── */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="mb-12">
            <p className="text-terracotta text-xs font-bold tracking-widest uppercase mb-2">Daily Routine</p>
            <h2 className="text-4xl font-bold text-walnut tracking-tight">How to Eat More Dry Fruits</h2>
            <p className="text-muted-foreground mt-2 max-w-xl">Simple, practical ways to add dry fruits to every part of your day.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {mealIdeas.map(m => (
              <div key={m.time} className={`rounded-2xl border p-6 ${m.bg}`}>
                <div className="flex items-center gap-3 mb-5">
                  <span className="text-2xl">{m.emoji}</span>
                  <h3 className={`text-lg font-bold ${m.accent}`}>{m.time}</h3>
                </div>
                <ul className="space-y-2.5">
                  {m.ideas.map(idea => (
                    <li key={idea} className="flex items-start gap-2.5 text-sm text-walnut/80">
                      <Zap className="h-4 w-4 shrink-0 mt-0.5 text-terracotta" />
                      {idea}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────── */}
      <section className="py-20 bg-walnut text-white">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <p className="text-terracotta text-xs font-bold tracking-widest uppercase mb-4">Ready to Start?</p>
          <h2 className="text-4xl sm:text-5xl font-bold mb-4 tracking-tight">
            Fuel your body<br />with the right food.
          </h2>
          <p className="text-white/60 text-lg max-w-xl mx-auto mb-10">
            Every order is lab-tested, farm-sourced, and packed fresh. Your healthiest habit starts here.
          </p>
          <Link href="/shop">
            <Button className="bg-terracotta hover:bg-terracotta/90 h-13 h-12 px-10 text-base font-semibold rounded-full gap-2">
              Shop Now <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

    </div>
  );
}
