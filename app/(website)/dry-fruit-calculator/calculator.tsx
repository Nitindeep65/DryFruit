"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Link2 } from "lucide-react";
import type { Product } from "@/lib/data";
import { MOST_PEOPLE, PLANS, type Plan } from "@/lib/how-much";
import { HowMuch } from "@/components/how-much";
import { Button } from "@/components/ui/button";

/**
 * The calculator with an address for each answer: /dry-fruit-calculator?people=50&for=wedding. The page is
 * built without it, so that the calculator is there before any script runs.
 */
export function Calculator({ products }: { products: Product[] }) {
  return <Suspense fallback={<Tool products={products} />}><FromAddress products={products} /></Suspense>;
}

function FromAddress({ products }: { products: Product[] }) {
  const address = useSearchParams();
  const people = Math.round(Number(address.get("people")));
  const plan = PLANS.find(({ id }) => id === address.get("for"))?.id;
  // The address changes with each press, and the calculator must not start again then.
  const [start] = useState({ people: people >= 1 && people <= MOST_PEOPLE ? people : undefined, plan });
  return <Tool products={products} {...start} />;
}

function Tool({ products, people, plan }: { products: Product[]; people?: number; plan?: Plan["id"] }) {
  const [copied, setCopied] = useState(false);
  const [answer, setAnswer] = useState(people || plan ? `?people=${people ?? 6}&for=${plan ?? "evening"}` : "");
  const remember = (number: number, occasion: Plan["id"]) => {
    const next = `?people=${number}&for=${occasion}`;
    setCopied(false);
    setAnswer(next);
    window.history.replaceState(null, "", next);
  };
  const share = async () => {
    // Not the address of the window: a link to this same page in the menu takes the answer out of it.
    const url = `${window.location.origin}${window.location.pathname}${answer}`;
    try {
      // On phones the usual window for sending something. It is not there on most computers.
      if (navigator.share) await navigator.share({ title: document.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {} // closed without sending
  };
  return (
    <div className="rounded-2xl bg-[#351F12] p-4 text-cream sm:p-8 lg:p-12">
      <HowMuch products={products} people={people} plan={plan} onChange={remember} />
      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-cream/20 pt-5">
        <Button variant="quiet" size="touch" onClick={share} className="border-cream/50 bg-transparent text-cream hover:border-cream hover:bg-cream/10 hover:text-cream">
          {copied ? <><Check /> Link copied</> : <><Link2 /> Send this to someone</>}
        </Button>
        <p className="text-sm text-cream/85">The link keeps the number of people and the occasion.</p>
      </div>
    </div>
  );
}
