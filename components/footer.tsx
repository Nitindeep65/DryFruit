import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { DELIVERY, SHOP, SHOP_GROUPS } from "@/lib/shop-facts";
import { Logo } from "@/components/header";
import { Container } from "@/components/site/section";
import { SignedInLine } from "@/components/site/signed-in-line";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "All products", href: "/shop" },
      ...SHOP_GROUPS.map((group) => ({ label: group.label, href: `/shop?category=${group.category}` })),
      { label: "Gifts", href: "/gifting" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "Our story", href: "/why-us" },
      { label: "Blog", href: "/blog" },
      { label: "Nutrition guide", href: "/nutrition" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Track an order", href: "/track" },
      { label: "Help and contact", href: "/support" },
      { label: "Delivery", href: "/terms#shipping" },
      { label: "Returns and refunds", href: "/terms#returns" },
      { label: "Privacy", href: "/terms#privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

/** During checkout: only what someone may want to know before paying. It opens beside the page, so nothing typed is lost. */
export function CheckoutFooter() {
  const links = [{ label: "Help and contact", href: "/support" }, ...columns[2].links.slice(2)];
  return (
    <footer className="border-t border-border print:hidden">
      <Container className="flex flex-wrap items-center gap-x-6 gap-y-1 py-4 text-sm text-muted-foreground">
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-6 max-lg:w-full lg:mr-auto">
          <p>© {new Date().getFullYear()} ValleyNuts</p>
          <SignedInLine />
        </div>
        {links.map(({ label, href }) => (
          <a key={label} href={href} target="_blank" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-walnut hover:underline">{label}<span className="sr-only"> (opens a new tab)</span></a>
        ))}
      </Container>
    </footer>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-sand pb-[calc(var(--phone-bar,0px)+var(--buy-bar,0px)+env(safe-area-inset-bottom))] print:hidden">
      <div aria-hidden="true" className="khatamband h-6 border-b border-gold/40 opacity-60" />
      <Container className="grid grid-cols-2 gap-x-6 gap-y-8 py-10 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:py-14">
        <div className="col-span-2 space-y-4 sm:col-span-3 lg:col-span-1">
          <Link href="/" aria-label="ValleyNuts home" className="inline-block rounded-lg"><Logo /></Link>
          <p className="max-w-sm text-base leading-relaxed text-muted-foreground">
            Dry fruits, nuts and honey from Kashmir and beyond, each sold with its real origin.
          </p>
          <ul className="space-y-1 text-base text-walnut">
            <li>
              <a href={`mailto:${SHOP.email}`} className="inline-flex min-h-11 items-center gap-2.5 underline-offset-4 hover:underline">
                <Mail className="size-4 text-terracotta" /> {SHOP.email}
              </a>
            </li>
            {SHOP.phone && (
              <li>
                <a href={`tel:${String(SHOP.phone).replace(/\s/g, "")}`} className="inline-flex min-h-11 items-center gap-2.5 underline-offset-4 hover:underline">
                  <Phone className="size-4 text-terracotta" /> {SHOP.phone}
                </a>
              </li>
            )}
            <li className="flex min-h-11 items-center gap-2.5"><MapPin className="size-4 text-terracotta" /> {SHOP.region}</li>
          </ul>
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-base font-semibold text-walnut">{column.title}</p>
            <ul className="mt-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="inline-flex min-h-10 items-center text-base text-muted-foreground underline-offset-4 hover:text-walnut hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <Container className="flex flex-col gap-1 border-t border-walnut/15 py-5 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} ValleyNuts</p>
        <p>{DELIVERY.free}. Pictures of products are illustrations.</p>
      </Container>
    </footer>
  );
}
