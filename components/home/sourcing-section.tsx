export function SourcingSection() {
  return (
    <section className="py-16 bg-cream border-t border-earth/10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-terracotta text-xs font-bold tracking-widest uppercase mb-2 block">Our Roots</span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-walnut">Sourced from the Heart of Kashmir</h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2 max-w-md mx-auto">We partner directly with smallholder farmers in specific micro-regions known for producing the absolute best quality.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { region: "Budgam", crop: "Mamra Almonds", farmer: "Abid & family", story: "Harvesting rare Mamra almonds using traditional mountain spring irrigation.", icon: "🏔️" },
            { region: "Shopian", crop: "Kashmiri Walnuts", farmer: "Gulzar Ahmad", story: "Tending to 80-year-old walnut heritage trees for unmatched rich oil content.", icon: "🌳" },
            { region: "Kargil", crop: "Dried Apricots", farmer: "Fatima Bi", story: "Sun-drying sweet, golden apricots naturally on terraces at 8,000 ft altitude.", icon: "☀️" },
            { region: "Pahalgam", crop: "Wild Mountain Honey", farmer: "Mohammad Yusuf", story: "Migrating beehives along high-altitude wildflower meadows for raw honey.", icon: "🐝" },
          ].map((item, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-earth/8 p-5 hover:shadow-lg transition-all duration-300">
              <span className="text-3xl mb-3 block">{item.icon}</span>
              <span className="text-[10px] font-bold text-terracotta tracking-widest uppercase">{item.region}</span>
              <h3 className="text-base font-bold text-walnut mt-1">{item.crop}</h3>
              <p className="text-xs text-walnut/50 mt-1 italic font-medium">By {item.farmer}</p>
              <p className="text-xs text-walnut/70 mt-3 leading-relaxed">&quot;{item.story}&quot;</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
