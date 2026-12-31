import { CheckoutFooter, Footer } from "@/components/footer";
import { Header, PhoneBar } from "@/components/header";
import { ExceptOn } from "@/components/site/except-on";
import { CalmMotion } from "@/components/site/motion";
import { groupsOnSale } from "@/lib/groups-on-sale";
import { currentFestival } from "@/lib/persistence/festivals";
import { frontForKeptPage, rulesForKeptPage } from "@/lib/refresh-pages";
import { ShopRulesProvider } from "@/lib/use-shop-rules";
import { WebsiteOverlays } from "@/components/website-overlays";

/** Pages are kept, so once an hour they look if a festival has begun or ended. The admin's switch works at once. */
export const revalidate = 3600;

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const [festival, groups, rules, front] = await Promise.all([currentFestival(), groupsOnSale(), rulesForKeptPage(), frontForKeptPage()]);
  // A running festival speaks first, then the owner.
  const greeting = festival ? { text: festival.strip, ground: festival.colours.words === "light" ? festival.colours.ground : null } : front.strip ? { text: front.strip, ground: null } : null;
  return (
    <CalmMotion>
      <ShopRulesProvider rules={rules}>
        <div className="storefront flex min-h-dvh flex-col print:min-h-0">
          <a href="#content" className="sr-only rounded-lg bg-walnut px-4 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50">
            Skip to the page
          </a>
          <Header groups={groups} greeting={greeting} />
          <main id="content" className="flex-1">{children}</main>
          <ExceptOn path="/checkout" instead={<CheckoutFooter />}><Footer groups={groups} rules={rules} /></ExceptOn>
          <PhoneBar />
          <WebsiteOverlays />
        </div>
      </ShopRulesProvider>
    </CalmMotion>
  );
}
