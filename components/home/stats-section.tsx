export function StatsSection() {
  return (
    <section className="relative bg-walnut text-white overflow-hidden">
      {/* Top separator line */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-terracotta/40 to-transparent" />
      {/* Bottom separator line */}
      <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Ambient glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-80 h-80 bg-terracotta/8 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-80 h-80 bg-gold/6 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {[
            { value: "50K+", label: "Happy Customers", sub: "Across India", icon: "👥" },
            { value: "100%", label: "Natural & Pure",   sub: "No additives ever", icon: "🌿" },
            { value: "4.8★", label: "Average Rating",   sub: "Verified reviews", icon: "⭐" },
            { value: "3–5d", label: "Delivery",         sub: "Pan India shipping", icon: "🚚" },
          ].map((stat, idx) => (
            <div
              key={idx}
              className="relative group px-6 sm:px-10 py-10 sm:py-12 text-center border-r border-white/8 last:border-r-0 [&:nth-child(2)]:border-r-white/8 [&:nth-child(1)]:border-r-white/8 max-lg:[&:nth-child(2)]:border-r-0 max-lg:[&:nth-child(3)]:border-t max-lg:[&:nth-child(3)]:border-t-white/8 max-lg:[&:nth-child(4)]:border-t max-lg:[&:nth-child(4)]:border-t-white/8"
            >
              {/* Hover shimmer */}
              <div className="absolute inset-0 bg-gradient-to-b from-terracotta/0 to-terracotta/0 group-hover:from-terracotta/5 group-hover:to-transparent transition-all duration-500 pointer-events-none" />

              {/* Icon pill */}
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-white/6 border border-white/10 mb-4 text-xl group-hover:bg-terracotta/15 group-hover:border-terracotta/30 transition-all duration-300">
                {stat.icon}
              </div>

              <p className="text-4xl sm:text-5xl lg:text-6xl font-black text-terracotta leading-none mb-2 tracking-tight tabular-nums">
                {stat.value}
              </p>
              <p className="text-white font-semibold text-sm sm:text-base mb-1">{stat.label}</p>
              <p className="text-white/35 text-[11px] sm:text-xs tracking-wide">{stat.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
