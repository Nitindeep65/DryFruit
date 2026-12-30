import { Container } from "@/components/site/section";

/** The shape of the shop while its products are on their way. */
export default function Loading() {
  return (
    <Container className="pb-14 pt-5 sm:pt-8 lg:pt-10">
      <p role="status" className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">Loading products…</p>
      <div aria-hidden="true" className="mt-4 h-11 rounded-full bg-sand sm:mt-6 sm:w-96" />
      <ul aria-hidden="true" className="mt-18 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:mt-8 lg:grid-cols-4 lg:gap-x-6">
        {Array.from({ length: 8 }, (_, index) => (
          <li key={index}>
            <div className="aspect-square rounded-xl bg-sand" />
            <div className="mt-3 h-4 w-4/5 rounded bg-sand" />
            <div className="mt-2 h-4 w-1/2 rounded bg-sand" />
            <div className="mt-24 h-11 rounded-lg bg-sand" />
          </li>
        ))}
      </ul>
    </Container>
  );
}
