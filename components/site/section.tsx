import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { FestivalPicture } from "@/components/festival/festival-picture";
import { SHOP } from "@/lib/shop-facts";
import { cn } from "@/lib/utils";
import { Arch } from "./arch";
import { JsonLd } from "./json-ld";

/** The page width used by every shop page. */
export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)} {...props} />;
}

/** One block of a page, with the same air above and below everywhere. */
export function Section({ className, children, ...props }: React.ComponentProps<"section">) {
  return (
    <section className={cn("py-12 sm:py-16 lg:py-20", className)} {...props}>
      <Container>{children}</Container>
    </section>
  );
}

/** A section title, with an optional line under it and a link beside it. */
export const bigTitle = "font-heading text-[1.875rem] leading-[1.12] sm:text-5xl lg:text-[3.25rem]";

export function SectionHeading({
  title, text, link, id, className, big, mark,
}: {
  title: string;
  text?: React.ReactNode;
  link?: { href: string; label: string };
  id?: string;
  className?: string;
  /** The larger titles of the landing page. */
  big?: boolean;
  /** With the sign of the running festival beside it. */
  mark?: boolean;
}) {
  return (
    <div className={cn("mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 sm:mb-8", className)}>
      <div className="max-w-2xl">
        <h2 id={id} className={cn("text-walnut", big ? bigTitle : "font-heading text-[1.75rem] leading-tight sm:text-4xl")}>
          {title}{mark && <span aria-hidden="true" className="festival-mark -my-2 ml-3 size-[1.35em] align-middle" />}
        </h2>
        {text && <p className="mt-2 text-base leading-relaxed text-muted-foreground">{text}</p>}
      </div>
      {link && <TextLink href={link.href}>{link.label}</TextLink>}
    </div>
  );
}

export function TextLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-terracotta underline-offset-4 hover:underline",
        className
      )}
    >
      {children}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/** The top of an inner page: where you are, the title and one line. */
export function PageHeader({
  title, text, trail, pictures, children,
}: {
  title: string;
  text?: React.ReactNode;
  trail: { href?: string; label: string }[];
  /** Two pictures for the arches beside the title. Seen from tablets up; a phone keeps the space for the page itself. */
  pictures?: [front: string, back: string];
  children?: React.ReactNode;
}) {
  return (
    <div className="festive under-garland relative isolate border-b border-border bg-sand pt-(--trim)">
      {!pictures && <FestivalPicture className="max-lg:hidden" />}
      <Container className={cn("relative py-6 sm:py-10", pictures && "md:flex md:min-h-72 md:flex-col md:items-start md:justify-center md:pr-80 lg:min-h-80 lg:pr-96")}>
        {pictures && (
          <div aria-hidden="true" className="absolute bottom-0 right-6 hidden items-end md:flex lg:right-8">
            {pictures.map((src, index) => (
              <Arch key={src} line="var(--gold)" className={index === 0 ? "w-36 lg:w-44" : "ml-4 w-24 lg:w-28"}>
                <Image src={src} alt="" fill sizes="(max-width: 767px) 1px, 180px" className="object-cover" />
              </Arch>
            ))}
          </div>
        )}
        <Breadcrumbs trail={trail} />
        <h1 className={cn("mt-3 max-w-3xl font-heading text-[2rem] leading-[1.15] text-walnut sm:text-5xl", !pictures && "lg:festival:max-w-[52%]")}>{title}</h1>
        {text && <p className={cn("mt-3 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg", !pictures && "lg:festival:max-w-[50%]")}>{text}</p>}
        {children}
      </Container>
    </div>
  );
}

/** Where the page stands in the shop, for shoppers and, as data, for search results. */
export function Breadcrumbs({ trail, titleFollows }: {
  trail: { href?: string; label: string }[];
  /** The last step is the title right below, so a phone leaves it out. */
  titleFollows?: boolean;
}) {
  const steps = [{ href: "/", label: "Home" }, ...trail];
  return (
    <nav aria-label="Breadcrumb">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          // The last step is the page itself and needs no address.
          itemListElement: steps.map(({ href, label }, index) => ({ "@type": "ListItem", position: index + 1, name: label, ...(href && index < steps.length - 1 && { item: new URL(href, SHOP.url).href }) })),
        }}
      />
      <ol className="flex min-w-0 flex-wrap items-center gap-x-1 text-sm text-muted-foreground">
        {steps.map((step, index, all) => (
          <li key={step.label} className={cn("flex min-w-0 items-center gap-1", titleFollows && index === all.length - 1 && "max-sm:sr-only")}>
            {index > 0 && <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />}
            {step.href && index < all.length - 1 ? (
              <Link href={step.href} className="py-1 hover:text-walnut hover:underline">{step.label}</Link>
            ) : (
              <span aria-current="page" className="truncate py-1 text-walnut">{step.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
