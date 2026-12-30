"use client";

import { useEffect } from "react";
import { Container } from "@/components/site/section";
import { Button } from "@/components/ui/button";
import { useShopRules } from "@/lib/use-shop-rules";

export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  const { email } = useShopRules();
  useEffect(() => console.error(error), [error]);
  return (
    <Container className="py-16 text-center sm:py-24">
      <h1 className="font-heading text-[2rem] leading-tight text-walnut sm:text-5xl">This page did not load</h1>
      <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
        This is a fault on our side or a weak connection. Your cart is safe. If it stays, write to{" "}
        <a href={`mailto:${email}`} className="font-semibold text-terracotta underline underline-offset-4">{email}</a>.
      </p>
      <Button variant="cta" size="xl" className="mt-6" onClick={() => retry()}>Try again</Button>
    </Container>
  );
}
