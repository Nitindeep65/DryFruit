import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { PageHeader, Section, TextLink } from "@/components/site/section";
import { buttonVariants } from "@/components/ui/button";
import { rulesForKeptPage } from "@/lib/refresh-pages";
import { SHOP } from "@/lib/shop-facts";
import { enquiryLink } from "@/lib/shop-rules";

export const metadata: Metadata = {
  title: "Reviews",
  description: "There are no published reviews of ValleyNuts yet. If you bought from us, write and tell us how it was.",
  alternates: { canonical: `${SHOP.url}/reviews` },
  // Nothing to find here until there are real reviews.
  robots: { index: false },
};

export default async function ReviewsPage() {
  const rules = await rulesForKeptPage();
  return (
    <>
      <PageHeader title="No reviews yet" text="We have not published any reviews. When there are some, they will be from people who bought from us." trail={[{ label: "Reviews" }]} />
      <Section className="py-10 sm:py-12 lg:py-16">
        <div className="max-w-2xl">
          <h2 className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">Did you buy from us?</h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Tell us how it was, good or bad. Your order number helps us to find what you bought.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href={enquiryLink(rules, "How my order was", "Order number: VN-\r\nWhat I bought:\r\nHow it was:\r\n")} className={buttonVariants({ variant: "cta", size: "xl" })}><Mail /> Write to us</a>
            <TextLink href="/shop">See all products</TextLink>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            This opens your mail app. The address is <a href={`mailto:${rules.email}`} className="font-semibold text-terracotta underline underline-offset-4">{rules.email}</a>.
          </p>
        </div>
      </Section>
    </>
  );
}
