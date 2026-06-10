import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, ChevronRight, ShieldCheck, Heart, Award } from "lucide-react";

interface Props {
  params: Promise<{ slug: string }>;
}

const articlesData = {
  "kashmiri-vs-california-almonds": {
    title: "Kashmiri vs California Almonds — What's the Difference?",
    category: "Nutrition",
    date: "June 8, 2026",
    readTime: "5 min read",
    emoji: "🥜",
    excerpt: "Discover why Kashmiri Mamra almonds are superior in oil content, taste, and nutrition compared to large California almonds.",
    keywords: ["mamra almonds vs california almonds", "kashmiri mamra almonds benefits", "oil content in mamra almonds", "organic almonds india"],
    content: (
      <div className="space-y-6 text-walnut/80 leading-relaxed text-sm sm:text-base">
        <p>
          Almonds are a staple of health food diets, but not all almonds are created equal. In the dry fruits market, you'll commonly find large, uniform <strong>California almonds</strong> and smaller, irregular <strong>Kashmiri Mamra almonds</strong>.
        </p>
        <p>
          While California almonds dominate the global market due to volume and cheaper pricing, Kashmiri Mamra almonds are widely regarded as a premium nutrition powerhouse. Let's explore why the difference is vast and why Kashmiri Mamra almonds are superior in taste, oil content, and health benefits.
        </p>

        <h2 className="text-xl sm:text-2xl font-bold text-walnut pt-4">1. Oil Content: The Real Measure of Nutrients</h2>
        <p>
          The primary benefit of eating almonds comes from their healthy monounsaturated fats and Vitamin E. Kashmiri Mamra almonds contain up to <strong>50% natural oil</strong>. In comparison, California almonds undergo industrial pasteurization and processing, which reduces their natural oil content to around <strong>25% to 30%</strong>.
        </p>
        <div className="p-5 rounded-2xl bg-cream/40 border border-earth/8 my-4">
          <p className="font-bold text-walnut flex items-center gap-1.5 mb-1 text-xs uppercase tracking-wider text-terracotta">
            <Heart className="h-4 w-4" /> Health Fact
          </p>
          <p className="text-xs sm:text-sm text-walnut/75">
            The high oil content in Kashmiri Mamra almonds makes them highly beneficial for brain development, cholesterol regulation, and skin health.
          </p>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-walnut pt-4">2. Cultivation and Sourcing Methods</h2>
        <p>
          California almonds are produced in high-volume, highly mechanized commercial orchards. They are harvested by machines, washed, and chemically treated or pasteurized for shelf life. 
        </p>
        <p>
          Kashmiri Mamra almonds are grown organically and harvested by hand in smaller, traditional orchards across the Kashmir valley. No chemicals, artificial pest controls, or pasteurization techniques are used, ensuring you receive them in their purest, rawest form.
        </p>

        <h2 className="text-xl sm:text-2xl font-bold text-walnut pt-4">3. Taste and Appearance</h2>
        <p>
          California almonds are visually perfect—large, flat, uniform, and smooth. However, they are relatively bland and dry because of the lower oil content. 
        </p>
        <p>
          Kashmiri Mamra almonds are smaller, curved, and irregular, with a slightly rougher surface. Yet, their flavor is distinct, sweet, rich, and intensely nutty because of the unique climate and traditional dry-farming methods of the region.
        </p>

        <h2 className="text-xl sm:text-2xl font-bold text-walnut pt-4">Summary Comparison</h2>
        <div className="overflow-x-auto my-6 border border-earth/10 rounded-2xl">
          <table className="min-w-full divide-y divide-earth/10 text-xs sm:text-sm">
            <thead className="bg-cream/20">
              <tr>
                <th className="px-4 py-3 text-left font-bold text-walnut">Feature</th>
                <th className="px-4 py-3 text-left font-bold text-walnut">Kashmiri Mamra Almonds</th>
                <th className="px-4 py-3 text-left font-bold text-walnut">California Almonds</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-earth/8">
              <tr>
                <td className="px-4 py-3 font-bold text-walnut">Natural Oil</td>
                <td className="px-4 py-3 text-emerald-700 font-semibold">45% – 50%</td>
                <td className="px-4 py-3">25% – 30%</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-walnut">Processing</td>
                <td className="px-4 py-3 text-emerald-700 font-semibold">None (Raw & Natural)</td>
                <td className="px-4 py-3">Pasteurized (often with PPO)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-walnut">Taste</td>
                <td className="px-4 py-3 text-emerald-700 font-semibold">Rich, Sweet, Concentrated</td>
                <td className="px-4 py-3">Mild, Dry, Bland</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-walnut">Cultivation</td>
                <td className="px-4 py-3 text-emerald-700 font-semibold">Handpicked, Traditional</td>
                <td className="px-4 py-3">Mechanized, Commercial</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-walnut pt-4">Which Should You Choose?</h2>
        <p>
          If you are looking for cheap nuts to use in baking or high-volume recipes, California almonds are widely available. However, if you are consuming almonds daily for health, brain growth in kids, or premium nutrition, <strong>Kashmiri Mamra Almonds</strong> are the superior, chemical-free choice.
        </p>
      </div>
    )
  },
  "what-gi-tag-means-for-walnuts": {
    title: "What GI Tag Means for Kashmiri Walnuts",
    category: "Heritage",
    date: "May 24, 2026",
    readTime: "4 min read",
    emoji: "🏔️",
    excerpt: "Learn how the Geographical Indication (GI) tag guarantees authenticity, premium quality, and supports local farm families.",
    keywords: ["kashmiri walnuts gi tag", "geographical indication dry fruits", "authentic kashmiri walnuts online", "organic walnuts kashmir"],
    content: (
      <div className="space-y-6 text-walnut/80 leading-relaxed text-sm sm:text-base">
        <p>
          If you have shopped for premium dry fruits recently, you might have come across the phrase <strong>“GI Tagged”</strong>. What exactly does a Geographical Indication (GI) tag mean, and why does it represent a massive difference for Kashmiri walnuts and the farmers who grow them?
        </p>
        <p>
          Let's look at why the GI tag is the ultimate stamp of authenticity and quality in food products.
        </p>

        <h2 className="text-xl sm:text-2xl font-bold text-walnut pt-4">1. What is a Geographical Indication (GI)?</h2>
        <p>
          A GI tag is an official certification given to products that originate from a specific geographical territory. It ensures that the product possesses unique qualities, characteristics, or a reputation that are strictly due to its geographical origin. Just like Champagne can only come from Champagne, France, authentic <strong>Kashmiri Walnuts</strong> are protected by law.
        </p>

        <h2 className="text-xl sm:text-2xl font-bold text-walnut pt-4">2. Why Kashmiri Walnuts are Unique</h2>
        <p>
          Kashmir's high-altitude valleys, fertile organic soils, and clean glacial water create the perfect ecosystem for walnut trees. These factors result in walnuts that are:
        </p>
        <ul className="list-disc list-inside space-y-2 pl-2">
          <li><strong>Higher in Antioxidants:</strong> Extraordinarily rich in Omega-3 fatty acids.</li>
          <li><strong>Thinner Shells:</strong> Easy to crack by hand (often referred to as 'paper-shell' walnuts).</li>
          <li><strong>Natural Oils:</strong> Rich, buttery taste with zero bitter aftertaste.</li>
        </ul>

        <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100 my-6">
          <p className="font-bold text-emerald-800 flex items-center gap-1.5 mb-1 text-xs uppercase tracking-wider">
            <Award className="h-4 w-4 text-emerald-700" /> Quality Assurance
          </p>
          <p className="text-xs sm:text-sm text-emerald-900/80">
            A GI tag prevents cheaper, low-quality imported walnuts from being mislabeled and sold as 'Kashmiri'. It is your guarantee of 100% authenticity.
          </p>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-walnut pt-4">3. Direct Impact on Kashmiri Farming Communities</h2>
        <p>
          Historically, middle-men dominated the dry fruit supply chain, taking most of the profits while farmers struggled. The GI registration helps local farming families in Kashmiri districts (such as Budgam and Shopian) fetch fair prices for their authentic yield.
        </p>
        <p>
          When you buy certified GI-tagged walnuts, you are directly supporting smallholder agricultural preservation and helping families continue ancient, ecological farming methods.
        </p>

        <h2 className="text-xl sm:text-2xl font-bold text-walnut pt-4">Conclusion</h2>
        <p>
          The GI tag is more than just a certificate; it is a celebration of origin, quality, and heritage. At ValleyNuts, we take pride in sourcing FSSAI certified, lab-tested, and authentic GI-Origin Kashmiri Walnuts directly from the farmers who nurture them.
        </p>
      </div>
    )
  },
  "how-to-detect-adulterated-dry-fruits": {
    title: "How to Detect Adulterated Dry Fruits",
    category: "Safety Guide",
    date: "May 12, 2026",
    readTime: "6 min read",
    emoji: "🔬",
    excerpt: "Simple home tests to detect sulphur dioxide, artificial coloring, and stale produce in your everyday dry fruits.",
    keywords: ["detect adulterated dry fruits", "sulfur dioxide test raisins", "saffron purity test at home", "pure dry fruits check"],
    content: (
      <div className="space-y-6 text-walnut/80 leading-relaxed text-sm sm:text-base">
        <p>
          With dry fruits becoming a daily health essential, the market has seen a rise in adulteration. Unscrupulous vendors sometimes treat stale nuts with chemicals, dyes, or preservatives to make them look fresh.
        </p>
        <p>
          How can you protect your family? Here are four simple, practical tests you can perform at home to check for common dry fruit adulterants.
        </p>

        <h2 className="text-xl sm:text-2xl font-bold text-walnut pt-4">1. The Sulphur Dioxide Test (For Raisins & Apricots)</h2>
        <p>
          Sulphur dioxide (SO₂) is often sprayed on golden raisins and dried apricots to give them a bright, neon-yellow, glossy look and extend shelf life. However, sulphur dioxide is a chemical preservative that can trigger asthma and digestion issues.
        </p>
        <p>
          <strong>The Purity Check:</strong> Real, naturally dried raisins and apricots will have a darker, brownish-amber tone and a slightly wrinkled, matte finish. If raisins look artificially bright yellow or golden, they are highly likely treated with sulphur.
        </p>

        <h2 className="text-xl sm:text-2xl font-bold text-walnut pt-4">2. The Warm Water Test (For Saffron Purity)</h2>
        <p>
          Saffron is the world's most expensive spice, making it a prime target for adulteration. Fake saffron is made of dyed corn starch, colored silk threads, or cheap safflower.
        </p>
        <p>
          <strong>The Purity Check:</strong> Place 2–3 strands of saffron in a small cup of warm water. 
        </p>
        <ul className="list-disc list-inside space-y-2 pl-2">
          <li><strong>Pure Saffron:</strong> Releases a golden-yellow color slowly (taking 10–15 minutes). The red strands themselves will retain their deep red color.</li>
          <li><strong>Adulterated Saffron:</strong> Releases color immediately, turning the water dark red or orange, and the strands themselves will turn white or pale.</li>
        </ul>

        <h2 className="text-xl sm:text-2xl font-bold text-walnut pt-4">3. The Shell Inspection (For Bleached Walnuts)</h2>
        <p>
          Stale walnuts are sometimes bleached with chlorine or chemical solutions to make the exterior shell look clean, white, and uniform. Bleaching agents can seep through the paper shells and contaminate the kernel inside.
        </p>
        <p>
          <strong>The Purity Check:</strong> Natural walnuts will have natural variations—spots, veins, and varying light-brown shell shades. Avoid shells that look unnaturally pristine, chalky, or have a chemical smell.
        </p>

        <div className="p-5 rounded-2xl bg-cream/40 border border-earth/8 my-6">
          <p className="font-bold text-walnut flex items-center gap-1.5 mb-1 text-xs uppercase tracking-wider text-terracotta">
            <ShieldCheck className="h-4 w-4" /> Safety Tip
          </p>
          <p className="text-xs sm:text-sm text-walnut/75">
            Always buy FSSAI certified dry fruits that specify third-party lab-testing for pesticides, heavy metals, and chemical preservatives.
          </p>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-walnut pt-4">4. The Moisture and Crunch Test</h2>
        <p>
          Some sellers spray water or keep dry fruits in humid spaces to increase their weight before selling them. This causes mold growth and reduces shelf life.
        </p>
        <p>
          <strong>The Purity Check:</strong> Press the nut (almond, walnut kernel, cashew) between your fingers. It should feel completely dry and firm. Bite into it—it must have a clean, crisp snap. If it feels soft, rubbery, or smells damp, avoid consuming it.
        </p>

        <h2 className="text-xl sm:text-2xl font-bold text-walnut pt-4">Conclusion</h2>
        <p>
          Knowledge is your best defense against food adulteration. By checking the colors, shell texture, and moisture levels, you can make sure your family eats clean. At ValleyNuts, we guarantee third-party lab-tested batches for every order to ensure 100% safety and purity.
        </p>
      </div>
    )
  }
};

export async function generateStaticParams() {
  return Object.keys(articlesData).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = articlesData[slug as keyof typeof articlesData];

  if (!article) {
    return { title: "Article Not Found" };
  }

  const title = `${article.title} | ValleyNuts Journal`;
  const description = article.excerpt;

  return {
    title,
    description,
    keywords: [
      "valleynuts blog",
      "dry fruit stories",
      "kashmiri dry fruits safety",
      ...article.keywords
    ],
    alternates: {
      canonical: `https://www.valleynuts.shop/blog/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `https://www.valleynuts.shop/blog/${slug}`,
      type: "article",
      publishedTime: new Date(article.date).toISOString(),
      authors: ["ValleyNuts"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    }
  };
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = articlesData[slug as keyof typeof articlesData];

  if (!article) {
    notFound();
  }

  return (
    <article className="min-h-screen bg-[#FAF8F5] py-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold mb-8">
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-terracotta hover:underline">
            <ArrowLeft className="h-4 w-4" /> Back to Blog
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="text-walnut/70 truncate">{article.category}</span>
        </div>

        {/* Article Header */}
        <header className="mb-10 text-center sm:text-left">
          <div className="text-6xl sm:text-7xl mb-6 select-none">{article.emoji}</div>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mb-4">
            <span className="text-[10px] uppercase font-extrabold tracking-wider bg-terracotta/8 text-terracotta px-2.5 py-1 rounded-full">
              {article.category}
            </span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> {article.date}
            </span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {article.readTime}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-walnut leading-tight mb-4">
            {article.title}
          </h1>
          <p className="text-sm sm:text-base text-walnut/60 font-medium italic">
            "{article.excerpt}"
          </p>
        </header>

        {/* Divider */}
        <div className="h-px bg-earth/10 w-full mb-10" />

        {/* Content Body */}
        <div className="prose prose-earth max-w-none mb-14">
          {article.content}
        </div>

        {/* Divider */}
        <div className="h-px bg-earth/10 w-full mb-10" />

        {/* Inline Conversion CTA Strip */}
        <div className="bg-gradient-to-br from-[#F5EFE6] to-[#FAF8F5] border border-earth/12 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="h-14 w-14 rounded-2xl bg-terracotta flex items-center justify-center text-3xl shrink-0 select-none shadow-md shadow-terracotta/20">
              🏷️
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-walnut">Taste the Pure Valley Difference</h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">Lab-tested, premium Kashmiri walnuts, almonds, and saffron.</p>
            </div>
          </div>
          <Link href="/shop" className="w-full sm:w-auto">
            <button className="w-full sm:w-auto h-12 px-6 bg-terracotta hover:bg-terracotta/95 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-lg shadow-terracotta/25 flex items-center justify-center gap-1.5 transition-all">
              Shop Bestsellers <ChevronRight className="h-4 w-4" />
            </button>
          </Link>
        </div>
      </div>
    </article>
  );
}
