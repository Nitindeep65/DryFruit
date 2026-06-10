"use client";

import Link from "next/link";
import { ArrowLeft, ChevronRight, Calendar, Clock, BookOpen } from "lucide-react";

const blogPosts = [
  {
    slug: "kashmiri-vs-california-almonds",
    title: "Kashmiri vs California Almonds — What's the Difference?",
    excerpt: "Discover why Kashmiri Mamra almonds are superior in oil content, taste, and nutrition compared to large California almonds.",
    date: "June 8, 2026",
    readTime: "5 min read",
    emoji: "🥜",
    category: "Nutrition"
  },
  {
    slug: "what-gi-tag-means-for-walnuts",
    title: "What GI Tag Means for Kashmiri Walnuts",
    excerpt: "Learn how the Geographical Indication (GI) tag guarantees authenticity, premium quality, and supports local farm families.",
    date: "May 24, 2026",
    readTime: "4 min read",
    emoji: "🏔️",
    category: "Heritage"
  },
  {
    slug: "how-to-detect-adulterated-dry-fruits",
    title: "How to Detect Adulterated Dry Fruits",
    excerpt: "Simple home tests to detect sulphur dioxide, artificial coloring, and stale produce in your everyday dry fruits.",
    date: "May 12, 2026",
    readTime: "6 min read",
    emoji: "🔬",
    category: "Safety Guide"
  }
];

export default function BlogListingPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {/* Back Link */}
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta hover:underline mb-8">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        {/* Header Section */}
        <div className="text-center mb-16">
          <span className="text-sage text-xs font-bold tracking-widest uppercase mb-2 block">Valley Chronicles</span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-walnut">The ValleyNuts Journal</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-3 max-w-lg mx-auto leading-relaxed">
            Your source for authentic stories, guides, and research on premium dry fruits, heritage farming, and healthy living.
          </p>
        </div>

        {/* Featured Post (First post displayed as large hero card) */}
        {blogPosts.length > 0 && (
          <div className="mb-12">
            <Link 
              href={`/blog/${blogPosts[0].slug}`}
              className="group flex flex-col lg:flex-row bg-white border border-earth/10 hover:border-terracotta/20 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <div className="lg:w-2/5 bg-cream/20 flex items-center justify-center p-10 lg:p-16 text-8xl select-none group-hover:scale-102 transition-transform duration-500">
                {blogPosts[0].emoji}
              </div>
              <div className="lg:w-3/5 p-8 lg:p-12 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-[10px] uppercase font-extrabold tracking-wider bg-terracotta/8 text-terracotta px-2.5 py-1 rounded-full">
                      {blogPosts[0].category}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> {blogPosts[0].date}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {blogPosts[0].readTime}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-walnut group-hover:text-terracotta transition-colors leading-tight mb-4">
                    {blogPosts[0].title}
                  </h2>
                  <p className="text-sm text-walnut/75 leading-relaxed mb-6">
                    {blogPosts[0].excerpt}
                  </p>
                </div>
                <span className="text-sm font-bold text-terracotta inline-flex items-center gap-1">
                  Read Article <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </Link>
          </div>
        )}

        {/* Rest of the posts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {blogPosts.slice(1).map((post, idx) => (
            <Link 
              key={idx} 
              href={`/blog/${post.slug}`}
              className="group flex flex-col bg-white border border-earth/10 hover:border-terracotta/20 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <div className="bg-cream/20 flex items-center justify-center p-8 text-6xl select-none group-hover:scale-102 transition-transform duration-500">
                {post.emoji}
              </div>
              <div className="p-6 sm:p-8 flex flex-col justify-between flex-1">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-[10px] uppercase font-extrabold tracking-wider bg-terracotta/8 text-terracotta px-2.5 py-1 rounded-full">
                      {post.category}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> {post.date}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {post.readTime}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-walnut group-hover:text-terracotta transition-colors leading-snug mb-3">
                    {post.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-walnut/70 leading-relaxed mb-6">
                    {post.excerpt}
                  </p>
                </div>
                <span className="text-xs sm:text-sm font-bold text-terracotta inline-flex items-center gap-1">
                  Read Article <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
