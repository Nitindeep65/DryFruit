"use client";

import { Accordion } from "@base-ui/react/accordion";
import { Plus } from "lucide-react";
import { HOME_QUESTIONS } from "@/lib/questions";
import { Section, TextLink } from "@/components/site/section";

/** What people ask before a first order. All answers are in the page, so the browser's search finds them. */
export function Questions() {
  return (
    <Section className="border-t border-border" aria-labelledby="questions">
      <div className="grid gap-x-14 gap-y-5 lg:grid-cols-[2fr_3fr]">
        <div>
          <h2 id="questions" className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">Before your first order</h2>
          <TextLink href="/support" className="mt-1">All questions and contact</TextLink>
        </div>
        <Accordion.Root hiddenUntilFound defaultValue={[HOME_QUESTIONS[0].q]} className="divide-y divide-walnut/15 border-y border-walnut/15">
          {HOME_QUESTIONS.map(({ q, a }) => (
            <Accordion.Item key={q} value={q}>
              <Accordion.Header>
                <Accordion.Trigger className="group flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 rounded-md py-3 text-left text-base font-semibold text-walnut outline-none hover:text-terracotta focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-lg">
                  {q}
                  <Plus className="size-5 shrink-0 text-terracotta transition-transform duration-200 group-data-panel-open:rotate-45" strokeWidth={1.75} />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0">
                <p className="max-w-prose pb-5 text-base leading-relaxed text-muted-foreground">{a}</p>
              </Accordion.Panel>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </Section>
  );
}
