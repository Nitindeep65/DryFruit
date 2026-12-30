import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { ShopGroup } from "@/lib/groups-on-sale";
import { SHOP } from "@/lib/shop-facts";
import { callLink, deliveryTexts, whatsappLink, type ShopRules } from "@/lib/shop-rules";
import { Logo } from "@/components/header";
import { cn } from "@/lib/utils";
import { Container } from "@/components/site/section";
import { SignedInLine } from "@/components/site/signed-in-line";
import css from "./footer.module.css";

const about = [
  { label: "Our story", href: "/why-us" },
  { label: "Blog", href: "/blog" },
  { label: "Nutrition guide", href: "/nutrition" },
  { label: "Dry fruit calculator", href: "/dry-fruit-calculator" },
  { label: "Site map", href: "/sitemap" },
];
const ruleLinks = [
  { label: "Delivery", href: "/terms#shipping" },
  { label: "Returns and refunds", href: "/terms#returns" },
  { label: "Privacy", href: "/terms#privacy" },
  { label: "Terms", href: "/terms" },
];
const contact = { label: "Help and contact", href: "/support" };

/** During checkout: only what someone may want to know before paying. It opens beside the page, so nothing typed is lost. */
export function CheckoutFooter() {
  const links = [contact, ...ruleLinks];
  return (
    <footer className="border-t border-border pb-[calc(var(--buy-bar,0px)+env(safe-area-inset-bottom))] print:hidden">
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

/** `groups` are those with something to buy, so no link leads to an empty shelf. */
export function Footer({ groups, rules }: { groups: ShopGroup[]; rules: ShopRules }) {
  const { email, phone, whatsapp } = rules;
  const columns = [
    { title: "Shop", links: [{ label: "All products", href: "/shop" }, ...groups.map(({ label, page }) => ({ label, href: page })), { label: "Gifts", href: "/gifting" }] },
    { title: "About", links: about },
    { title: "Help", links: [{ label: "Track an order", href: "/track" }, contact, ...ruleLinks] },
  ];
  return (
    <footer className="border-t border-border bg-sand pb-[calc(var(--phone-bar,0px)+var(--buy-bar,0px)+env(safe-area-inset-bottom))] print:hidden">
      <div aria-hidden="true" className="khatamband h-6 border-b border-gold/40 opacity-60" />
      <Container className="grid grid-cols-2 gap-x-6 gap-y-8 py-10 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:py-14">
        <div className="col-span-2 space-y-4 sm:col-span-3 lg:col-span-1">
          <Link href="/" aria-label="ValleyNuts home" className="inline-block rounded-lg"><Logo /></Link>
          <p className="max-w-sm text-base leading-relaxed text-muted-foreground">
            Nuts and dried fruits from Kashmir and beyond.
          </p>
          <ul className="space-y-1 text-base text-walnut">
            <li>
              <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center gap-2.5 underline-offset-4 hover:underline">
                <Mail className="size-4 text-terracotta" /> {email}
              </a>
            </li>
            {phone && (
              <li>
                <a href={callLink(phone)} className="inline-flex min-h-11 items-center gap-2.5 underline-offset-4 hover:underline">
                  <Phone className="size-4 text-terracotta" /> {phone}
                </a>
              </li>
            )}
            {whatsapp && (
              <li>
                <a href={whatsappLink(whatsapp)} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2.5 underline-offset-4 hover:underline">
                  <MessageCircle className="size-4 text-terracotta" /> WhatsApp
                </a>
              </li>
            )}
            <li className="flex min-h-11 items-center gap-2.5"><MapPin className="size-4 text-terracotta" /> {SHOP.region}</li>
          </ul>
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className={cn(column.title === "Help" && "max-sm:col-span-2")}>
            <p className="text-base font-semibold text-walnut">{column.title}</p>
            <ul className={cn("mt-2", column.title === "Help" && "max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-6")}>
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="inline-flex min-h-11 items-center text-base text-muted-foreground sm:min-h-10 underline-offset-4 hover:text-walnut hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <Container>
        <div className="flex flex-col gap-1 border-t border-walnut/15 py-5 text-sm text-muted-foreground sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} ValleyNuts</p>
          <p>{deliveryTexts(rules).free}. Pictures of products are illustrations.</p>
        </div>
      </Container>
      <Horizon />
    </footer>
  );
}

/** The end of every page: the name comes up behind the paper hills of the valley. */
function Horizon() {
  return (
    <div aria-hidden="true" className="relative h-[27vw] max-h-[24rem] select-none overflow-clip">
      <p className={`${css.sunrise} absolute inset-x-0 top-0 text-center font-heading text-[min(19.5vw,17.5rem)] leading-none text-[#D9BD97]`}>ValleyNuts</p>
      <svg viewBox="0 0 1440 240" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-[47%] w-full">
        <path d="M0 240V128L96 78l64 34 92-70 88 62 60-28 110 74 84-46 70 34 104-86 92 72 58-30 116 66 98-58 76 40 92-68 86 54 54-26V240Z" fill="#7C8A6B" />
        <path d="M0 240V170c120-52 230-58 350-18s220 46 340 6 210-52 330-16 280 52 420 0V240Z" fill="#56704A" />
        <path d="M0 240V206c160-34 300-26 440-6s260 24 400-2 270-34 380-10 160 16 220 6V240Z" fill="var(--deodar)" />
      </svg>
    </div>
  );
}
