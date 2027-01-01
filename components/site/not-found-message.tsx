import Link from "next/link";
import { Container } from "@/components/site/section";
import { buttonVariants } from "@/components/ui/button";

export function NotFoundMessage() {
  return (
    <Container className="py-16 text-center sm:py-24">
      <span aria-hidden="true" className="festival-mark mb-5 size-24" />
      <h1 className="font-heading text-[2rem] leading-tight text-walnut sm:text-5xl">This page is not here</h1>
      <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
        The address may have changed, or the product is no longer sold.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className={buttonVariants({ variant: "cta", size: "xl" })}>See all products</Link>
        <Link href="/" className={buttonVariants({ variant: "quiet", size: "xl" })}>Home page</Link>
      </div>
    </Container>
  );
}
