import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Star } from "lucide-react";

export function TestimonialsSection() {
  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-cream relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-72 h-72 bg-terracotta/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-gold/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="h-px w-8 bg-terracotta" />
              <span className="text-terracotta text-sm font-semibold tracking-widest uppercase">Customer Love</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-walnut mb-3 leading-tight">
              50,000+ Happy
              <span className="block text-terracotta">Customers Can&apos;t Be Wrong</span>
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base max-w-lg">
              Real reviews from real customers — unfiltered, unedited.
            </p>
          </div>

          {/* Aggregate rating pill */}
          <div className="shrink-0 flex items-center gap-4 bg-white border border-earth/15 rounded-2xl px-6 py-4 shadow-sm self-start lg:self-auto">
            <div className="text-center">
              <p className="text-4xl font-black text-walnut leading-none">4.8</p>
              <div className="flex gap-0.5 mt-1 justify-center">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-gold text-gold" />
                ))}
              </div>
            </div>
            <div className="w-px h-10 bg-earth/15" />
            <div>
              <p className="text-sm font-semibold text-walnut">4,200+ reviews</p>
              <p className="text-xs text-muted-foreground mt-0.5">Across all products</p>
            </div>
          </div>
        </div>

        {/* Reviews grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
          {[
            {
              name: "Priya Sharma",
              location: "Mumbai",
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
              product: "Premium Almonds",
              text: "Best dry fruits I've ever purchased online. The packaging is premium and delivery was super fast. The almonds are so fresh you can smell them through the bag!",
              rating: 5,
              verified: true,
              date: "1 month ago",
              avatar: "RK",
              avatarColor: "bg-blue-100 text-blue-700",
              featured: true,
            },
            {
              name: "Anita Patel",
              location: "Bangalore",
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
              product: "Mamra Almonds",
              text: "The Mamra almonds are pure gold — crisp, rich in natural oils, and nothing like standard store almonds. Perfect for my health goals. Reordered 3 times already.",
              rating: 5,
              verified: true,
              date: "2 months ago",
              avatar: "AM",
              avatarColor: "bg-amber-100 text-amber-700",
            },
          ].map((review, idx) => (
            <div
              key={idx}
              className={`relative flex flex-col rounded-2xl sm:rounded-3xl p-5 sm:p-6 border transition-all hover:-translate-y-0.5 hover:shadow-xl ${
                review.featured
                  ? "bg-walnut text-white border-walnut shadow-lg shadow-walnut/20 md:row-span-1"
                  : "bg-white border-earth/12 shadow-sm"
              }`}
            >
              {/* Quote mark */}
              <span
                className={`absolute top-4 right-5 text-5xl font-serif leading-none select-none ${
                  review.featured ? "text-white/10" : "text-earth/10"
                }`}
              >
                &quot;
              </span>

              {/* Stars + product tag */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex gap-0.5">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        review.featured ? "fill-gold text-gold" : "fill-gold text-gold"
                      }`}
                    />
                  ))}
                </div>
                <span
                  className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${
                    review.featured
                      ? "bg-white/15 text-cream/80"
                      : "bg-terracotta/8 text-terracotta"
                  }`}
                >
                  {review.product}
                </span>
              </div>

              {/* Review text */}
              <p
                className={`text-sm sm:text-base leading-relaxed flex-1 mb-5 ${
                  review.featured ? "text-cream/85" : "text-walnut/75"
                }`}
              >
                &quot;{review.text}&quot;
              </p>

              {/* Footer */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      review.featured ? "bg-white/15 text-white" : review.avatarColor
                    }`}
                  >
                    {review.avatar}
                  </div>
                  <div>
                    <p
                      className={`text-sm font-semibold leading-none ${
                        review.featured ? "text-white" : "text-walnut"
                      }`}
                    >
                      {review.name}
                    </p>
                    <p
                      className={`text-xs mt-0.5 ${
                        review.featured ? "text-cream/50" : "text-muted-foreground"
                      }`}
                    >
                      {review.location}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {review.verified && (
                    <span
                      className={`text-[10px] font-semibold flex items-center gap-1 ${
                        review.featured ? "text-sage" : "text-sage"
                      }`}
                    >
                      <span className="h-3.5 w-3.5 rounded-full bg-sage/20 flex items-center justify-center text-[8px]">✓</span>
                      Verified
                    </span>
                  )}
                  <span
                    className={`text-[10px] ${
                      review.featured ? "text-cream/35" : "text-muted-foreground/60"
                    }`}
                  >
                    · {review.date}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* See All Reviews Link */}
        <div className="mt-8 text-center">
          <Link href="/reviews" className="inline-flex items-center gap-1.5 text-sm font-bold text-terracotta hover:text-terracotta/80 transition-colors group">
            See All Customer Reviews <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Bottom CTA */}
        <div className="mt-10 sm:mt-12 text-center">
          <p className="text-muted-foreground text-sm mb-4">
            Join thousands of happy customers across India
          </p>
          <Link href="/shop">
            <Button className="bg-terracotta hover:bg-terracotta/90 text-white px-8 py-3 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all">
              Shop Now & Experience the Difference
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
