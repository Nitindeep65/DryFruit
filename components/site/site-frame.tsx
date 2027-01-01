import { CheckoutFooter, Footer } from "@/components/footer";
import { FestivalProvider } from "@/components/festival/use-festival";
import { Header, PhoneBar } from "@/components/header";
import { ExceptOn } from "@/components/site/except-on";
import { CalmMotion } from "@/components/site/motion";
import { WebsiteOverlays } from "@/components/website-overlays";
import { dressingOf, type Festival } from "@/lib/festivals";
import { groupsOnSale } from "@/lib/groups-on-sale";
import { frontForKeptPage, rulesForKeptPage } from "@/lib/refresh-pages";
import { ShopRulesProvider } from "@/lib/use-shop-rules";

/** What stands around every page of the shop: the greeting, the header, the footer and the bars. A running festival dresses all of it. */
export async function SiteFrame({ festival, children }: { festival: Festival | null; children: React.ReactNode }) {
  const [groups, rules, front] = await Promise.all([groupsOnSale(), rulesForKeptPage(), frontForKeptPage()]);
  const dressing = festival && dressingOf(festival);
  return (
    <CalmMotion>
      <ShopRulesProvider rules={rules}>
        <FestivalProvider festival={dressing}>
          <div className="storefront flex min-h-dvh flex-col print:min-h-0" data-festival={festival?.id} style={dressing?.style as React.CSSProperties | undefined}>
            <a href="#content" className="sr-only rounded-lg bg-walnut px-4 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50">
              Skip to the page
            </a>
            {/* A running festival speaks first, then the owner. */}
            <Header groups={groups} greeting={festival?.strip ?? (front.strip || null)} />
            {festival && (
              <ExceptOn path="/checkout" instead={null}>
                <div data-hangs aria-hidden="true" className="relative z-20 h-0 print:hidden"><div className="garland" /></div>
              </ExceptOn>
            )}
            <main id="content" className="flex-1">{children}</main>
            <ExceptOn path="/checkout" instead={<CheckoutFooter />}><Footer groups={groups} rules={rules} festival={festival} /></ExceptOn>
            <PhoneBar />
            <WebsiteOverlays />
          </div>
        </FestivalProvider>
      </ShopRulesProvider>
    </CalmMotion>
  );
}
