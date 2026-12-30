"use client";

import { useEffect } from "react";
import { Container } from "@/components/site/section";
import { Button } from "@/components/ui/button";

export default function ShopError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <Container className="py-16 text-center sm:py-24">
      <h1 className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">The products did not load</h1>
      <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
        This is a fault on our side or a weak connection. Your cart is safe.
      </p>
      <Button variant="cta" size="xl" className="mt-6" onClick={() => retry()}>Try again</Button>
    </Container>
  );
}
