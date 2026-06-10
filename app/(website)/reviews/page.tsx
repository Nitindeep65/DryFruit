"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Star, ShieldCheck, MapPin, ArrowLeft, SlidersHorizontal, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";

const reviewsData = [
  {
    name: "Priya Sharma",
    location: "Mumbai",
    productSlug: "kashmiri-walnuts",
    product: "Kashmiri Walnuts",
    text: "The quality of Kashmiri walnuts is exceptional. Fresh, crunchy, and perfectly packed. I've tried many brands but nothing comes close to this.",
    rating: 5,
    verified: true,
    date: "2 weeks ago",
    avatar: "PS",
    avatarColor: "bg-purple-100 text-purple-700",
  },
  {
    name: "Rahul Kumar",
    location: "Delhi",
    productSlug: "kashmiri-almonds",
    product: "Mamra Almonds",
    text: "Best dry fruits I've ever purchased online. The packaging is premium and delivery was super fast. The almonds are so fresh you can smell them through the bag!",
    rating: 5,
    verified: true,
    date: "1 month ago",
    avatar: "RK",
    avatarColor: "bg-blue-100 text-blue-700",
  },
  {
    name: "Anita Patel",
    location: "Bangalore",
    productSlug: "kashmiri-walnuts",
    product: "Kashmiri Walnuts",
    text: "Love the transparency in sourcing. Knowing exactly where my food comes from makes it even more special. The walnuts are my daily snack now.",
    rating: 5,
    verified: true,
    date: "3 weeks ago",
    avatar: "AP",
    avatarColor: "bg-green-100 text-green-700",
  },
  {
    name: "Vikram Singh",
    location: "Pune",
    productSlug: "kashmiri-saffron",
    product: "Kashmiri Saffron",
    text: "Ordered the Kashmiri Saffron for my family — they absolutely love the aroma. Finally pure saffron we can trust. Will be a repeat customer for sure.",
    rating: 5,
    verified: true,
    date: "1 week ago",
    avatar: "VS",
    avatarColor: "bg-orange-100 text-orange-700",
  },
  {
    name: "Deepa Nair",
    location: "Chennai",
    productSlug: "festive-gift-box",
    product: "Festive Gift Box",
    text: "Gifted the festive box to my parents for Diwali. The presentation was stunning and the quality was top-notch. Got so many compliments. Ordering again this year!",
    rating: 5,
    verified: true,
    date: "5 days ago",
    avatar: "DN",
    avatarColor: "bg-rose-100 text-rose-700",
  },
  {
    name: "Arjun Mehta",
    location: "Hyderabad",
    productSlug: "kashmiri-almonds",
    product: "Mamra Almonds",
    text: "The Mamra almonds are pure gold — crisp, rich in natural oils, and nothing like standard store almonds. Perfect for my health goals. Reordered 3 times already.",
    rating: 5,
    verified: true,
    date: "2 months ago",
    avatar: "AM",
    avatarColor: "bg-amber-100 text-amber-700",
  },
  {
    name: "Karan Johar",
    location: "Mumbai",
    productSlug: "kashmiri-saffron",
    product: "Kashmiri Saffron",
    text: "Purest saffron available in India. The strands are long and thick, color is deep red and the fragrance is divine. Essential for our festive cooking.",
    rating: 5,
    verified: true,
    date: "3 weeks ago",
    avatar: "KJ",
    avatarColor: "bg-purple-100 text-purple-700",
  },
  {
    name: "Meera Sen",
    location: "Delhi",
    productSlug: "kashmiri-walnuts",
    product: "Kashmiri Walnuts",
    text: "Unbelievably fresh! Normally store bought walnuts have a slightly bitter aftertaste, but these are sweet and buttery. Absolutely delicious.",
    rating: 5,
    verified: true,
    date: "1 week ago",
    avatar: "MS",
    avatarColor: "bg-blue-100 text-blue-700",
  },
  {
    name: "Rajesh G.",
    location: "Bangalore",
    productSlug: "kashmiri-almonds",
    product: "Mamra Almonds",
    text: "Extremely good for health. They might look smaller than regular almonds but they are packed with almond oil. Authentic Kashmiri Mamra almonds.",
    rating: 5,
    verified: true,
    date: "6 days ago",
    avatar: "RG",
    avatarColor: "bg-green-100 text-green-700",
  }
];

export default function ReviewsPage() {
  const [selectedProduct, setSelectedProduct] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");

  const products = useMemo(() => {
    const set = new Set(reviewsData.map(r => r.product));
    return ["all", ...Array.from(set)];
  }, []);

  const cities = useMemo(() => {
    const set = new Set(reviewsData.map(r => r.location));
    return ["all", ...Array.from(set)];
  }, []);

  const filteredReviews = useMemo(() => {
    return reviewsData.filter(r => {
      const matchProduct = selectedProduct === "all" || r.product === selectedProduct;
      const matchCity = selectedCity === "all" || r.location === selectedCity;
      return matchProduct && matchCity;
    });
  }, [selectedProduct, selectedCity]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {/* Back Link */}
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta hover:underline mb-8">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        {/* Header */}
        <div className="text-center mb-12">
          <span className="text-terracotta text-xs font-bold tracking-widest uppercase mb-2 block">Customer Voice</span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-walnut">Reviews & Testimonials</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2 max-w-md mx-auto">
            See what thousands of customers across India say about the purity and quality of ValleyNuts.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white border border-earth/10 rounded-2xl p-4 mb-8 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm">
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <SlidersHorizontal className="h-4 w-4 text-terracotta" />
            <span className="text-sm font-bold text-walnut">Filter Reviews</span>
          </div>

          <div className="flex flex-wrap gap-3 w-full sm:w-auto">
            {/* Product Filter */}
            <div className="flex-1 sm:flex-initial">
              <select
                value={selectedProduct}
                onChange={e => setSelectedProduct(e.target.value)}
                className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-earth/15 bg-white text-walnut focus:outline-none focus:border-terracotta"
              >
                <option value="all">All Products</option>
                {products.filter(p => p !== "all").map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* City Filter */}
            <div className="flex-1 sm:flex-initial">
              <select
                value={selectedCity}
                onChange={e => setSelectedCity(e.target.value)}
                className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-earth/15 bg-white text-walnut focus:outline-none focus:border-terracotta"
              >
                <option value="all">All Cities</option>
                {cities.filter(c => c !== "all").map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Reviews Grid */}
        {filteredReviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReviews.map((review, idx) => (
              <div key={idx} className="bg-white border border-earth/10 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between relative">
                {/* Quote decoration */}
                <span className="absolute top-4 right-5 text-5xl font-serif leading-none select-none text-earth/10">"</span>
                
                <div>
                  {/* Stars & Product Tag */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex gap-0.5">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-gold text-gold" />
                      ))}
                    </div>
                    <Link href={`/product/${review.productSlug}`}>
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-terracotta/8 text-terracotta hover:bg-terracotta/15 transition-all">
                        {review.product}
                      </span>
                    </Link>
                  </div>

                  {/* Review Text */}
                  <p className="text-sm text-walnut/70 leading-relaxed italic mb-5">
                    "{review.text}"
                  </p>
                </div>

                {/* Footer */}
                <div className="border-t border-earth/6 pt-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-walnut shrink-0 ${review.avatarColor}`}>
                      {review.avatar}
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-walnut">{review.name}</p>
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-muted-foreground" /> {review.location}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3 text-emerald-700" /> Verified
                    </span>
                    <p className="text-[9px] text-muted-foreground/60 mt-1">{review.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white border border-earth/10 rounded-3xl">
            <span className="text-5xl block mb-4">💬</span>
            <h3 className="text-lg font-bold text-walnut">No reviews match your filter</h3>
            <p className="text-xs text-muted-foreground mt-1">Try resetting the dropdown filters above.</p>
            <Button
              onClick={() => { setSelectedProduct("all"); setSelectedCity("all"); }}
              className="mt-4 bg-terracotta text-white"
            >
              Reset Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
