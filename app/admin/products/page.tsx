import { Products } from "./products";

/** `?show=out` opens the list with what is sold out, `?show=check` with what looks wrong. The dashboard links here. */
export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const asked = (await searchParams).show;
  const show = asked === "out" || asked === "check" ? asked : "all";
  return <Products key={show} start={show} />;
}
