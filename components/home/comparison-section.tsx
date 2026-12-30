export function ComparisonSection() {
  return (
    <section className="py-16 bg-gradient-to-b from-cream to-white border-y border-earth/10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-terracotta text-xs font-bold tracking-widest uppercase mb-2 block">Transparency</span>
          <h3 className="text-2xl sm:text-3xl font-bold text-walnut">The ValleyNuts Difference</h3>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">Why buying direct and tested matters</p>
        </div>
        <div className="max-w-4xl mx-auto overflow-hidden rounded-2xl border border-earth/10 bg-white shadow-sm">
          <div className="grid grid-cols-3 bg-walnut text-white text-xs sm:text-sm font-bold py-3.5 px-4">
            <div>Feature</div>
            <div className="text-center text-terracotta">ValleyNuts</div>
            <div className="text-center text-stone-400">Typical Dry Fruits</div>
          </div>
          {[
            { feature: "Origin", valley: "100% Kashmir (GI Tagged)", typical: "Unlabeled (often Iranian/US sold as Kashmiri)" },
            { feature: "Lab Testing", valley: "Tested every batch (Pesticides, Heavy Metals)", typical: "No verification (high chemical load)" },
            { feature: "Supply Chain", valley: "Direct from farm, zero middlemen", typical: "4-5 middlemen (inflated pricing)" },
            { feature: "Harvest Time", valley: "Latest season crop only", typical: "Cold-stored up to 2 years" },
          ].map((row, i) => (
            <div key={i} className="grid grid-cols-3 text-xs sm:text-sm py-4 px-4 border-b border-earth/6 last:border-b-0 items-center">
              <div className="font-bold text-walnut">{row.feature}</div>
              <div className="text-center text-emerald-700 font-semibold bg-emerald-50 py-1.5 rounded-lg border border-emerald-100 mx-1">✓ {row.valley}</div>
              <div className="text-center text-stone-500 mx-1">{row.typical}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
