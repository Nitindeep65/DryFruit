"use client";

import Image from "next/image";
import { Accordion } from "@base-ui/react/accordion";
import { Plus } from "lucide-react";
import type { Product } from "@/lib/data";
import { originAnswer, topicsWith } from "@/lib/questions";
import { useShopRules } from "@/lib/use-shop-rules";
import { Arch } from "@/components/site/arch";
import { bigTitle, Section, TextLink } from "@/components/site/section";
import { cn } from "@/lib/utils";

/** What people ask before a first order. All answers are in the page, so the browser's search finds them. */
export function Questions({ products }: { products: Product[] }) {
  const questions = topicsWith(useShopRules()).flatMap(({ questions }) => questions.filter(({ home }) => home));
  return (
    <Section className="overflow-clip border-t border-border" aria-labelledby="questions">
      <div className="grid gap-x-14 gap-y-5 lg:grid-cols-[2fr_3fr] xl:gap-x-20">
        <div>
          <h2 id="questions" className={cn("text-walnut", bigTitle)}>Before your first order</h2>
          <TextLink href="/support" className="mt-1">All questions and contact</TextLink>
          <div aria-hidden="true" className="reveal mt-8 hidden w-64 lg:block xl:w-72">
            <Arch line="var(--gold)"><Image src="/moments/kahwa.jpg" alt="" fill sizes="(max-width: 1023px) 1px, 290px" className="object-cover" /></Arch>
          </div>
        </div>
        <Accordion.Root hiddenUntilFound defaultValue={[questions[0].q]} className="divide-y divide-walnut/15 self-start border-y border-walnut/15">
          {questions.map(({ q, a }) => (
            <Accordion.Item key={q} value={q}>
              <Accordion.Header>
                <Accordion.Trigger className="group flex min-h-16 w-full cursor-pointer items-center justify-between gap-4 rounded-md py-3 text-left text-base font-semibold text-walnut outline-none hover:text-terracotta focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-lg">
                  {q}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border border-walnut/20 text-terracotta transition-[rotate,background-color,color] duration-250 group-hover:border-terracotta group-data-panel-open:rotate-45 group-data-panel-open:border-terracotta group-data-panel-open:bg-terracotta group-data-panel-open:text-white"><Plus className="size-4" strokeWidth={2} /></span>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-250 ease-out data-ending-style:h-0 data-starting-style:h-0">
                <p className="max-w-prose pb-5 text-base leading-relaxed text-muted-foreground">{a === "origins" ? originAnswer(products) : a}</p>
              </Accordion.Panel>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </Section>
  );
}
