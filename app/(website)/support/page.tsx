import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { HeadButton } from "@/components/site/head-button";
import { PageHeader, Section } from "@/components/site/section";
import { buttonVariants } from "@/components/ui/button";
import { listProducts } from "@/lib/persistence/products";
import { answerLink as link, originAnswer, topicsWith } from "@/lib/questions";
import { rulesForKeptPage } from "@/lib/refresh-pages";
import { SHOP } from "@/lib/shop-facts";
import { callLink, enquiryLink, whatsappLink } from "@/lib/shop-rules";

export const metadata: Metadata = {
  title: "Help and contact: delivery, returns and orders",
  description: "Delivery costs and times, cash on delivery, tracking, returns, cancelling and storage for ValleyNuts orders, and how to write to us.",
  alternates: { canonical: `${SHOP.url}/support` },
};

const ORDER_QUESTION = ["Help with my order", "Order number: VN-\r\nWhat happened:\r\n\r\n(If something is damaged, please attach a photo.)\r\n"] as const;

/** Without the shop's list the page still helps, so a fault leaves out only the places. */
async function soldProducts() {
  try {
    return (await listProducts({ limit: 100 })).products.filter(({ variants }) => variants.length > 0).map(({ name, origin }) => ({ name, origin: origin ?? "" }));
  } catch (error) {
    console.error("Error reading products for the help page:", error);
    return [];
  }
}

export default async function SupportPage() {
  const [products, rules] = await Promise.all([soldProducts(), rulesForKeptPage()]);
  const { email, phone, whatsapp } = rules;
  return (
    <>
      <PageHeader title="Help and contact" text="Answers to what people ask most. If yours is not here, write to us." trail={[{ label: "Help and contact" }]}>
        <div className="mt-5 flex flex-wrap gap-3">
          {/* On wide screens the panel beside the answers has this button already. */}
          <HeadButton href="#contact" className="lg:hidden">Write to us</HeadButton>
          <Link href="/track" className={buttonVariants({ variant: "quiet", size: "xl" })}>Track an order</Link>
        </div>
      </PageHeader>

      <Section className="py-8 sm:py-12 lg:py-16">
        <div className="grid items-start gap-x-14 gap-y-10 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-10">
            {topicsWith(rules).map((topic) => (
              <section key={topic.id} id={topic.id} aria-labelledby={`${topic.id}-title`} className="scroll-mt-24">
                <h2 id={`${topic.id}-title`} className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-3xl">{topic.title}</h2>
                <div className="mt-3 divide-y divide-walnut/15 border-t border-walnut/15">
                  {topic.questions.map(({ q, a }) => (
                    <div key={q} className="grid gap-x-8 gap-y-1 py-4 md:grid-cols-[2fr_3fr]">
                      <h3 className="text-base font-semibold text-walnut">{q}</h3>
                      <p className="text-base leading-relaxed text-muted-foreground">{a === "origins" ? originAnswer(products) : a}</p>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <aside id="contact" aria-labelledby="contact-title" className="scroll-mt-24 rounded-xl bg-sand p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 id="contact-title" className="font-heading text-[1.75rem] leading-tight text-walnut">Write to us</h2>
            <p className="mt-3 text-base leading-relaxed text-walnut">About an order, tell us:</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-base leading-relaxed text-muted-foreground marker:text-terracotta">
              <li>your order number</li>
              <li>what happened</li>
              <li>with a photo, if something is damaged</li>
            </ul>
            <a href={enquiryLink(rules, ...ORDER_QUESTION)} className={buttonVariants({ variant: "cta", size: "xl", className: "mt-5 w-full" })}><Mail /> Write an email</a>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              This opens your mail app. You can also write to <a href={`mailto:${email}`} className={link}>{email}</a> from any other.
            </p>
            {whatsapp && <a href={whatsappLink(whatsapp)} target="_blank" rel="noopener" data-count="contact" className={buttonVariants({ variant: "quiet", size: "xl", className: "mt-3 w-full" })}><MessageCircle /> Write on WhatsApp</a>}
            {phone && <a href={callLink(phone)} data-count="contact" className={buttonVariants({ variant: "quiet", size: "xl", className: "mt-3 w-full" })}><Phone /> {phone}</a>}
          </aside>
        </div>
      </Section>
    </>
  );
}
