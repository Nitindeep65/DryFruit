import { STAGES, type Stage } from "@/lib/order-stage";
import { Orders } from "./orders";

/** `?stage=new` and `?search=VN-…` open the list like that. The dashboard links here. */
export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { stage, search } = await searchParams;
  const start = {
    stage: typeof stage === "string" && Object.hasOwn(STAGES, stage) ? (stage as Stage) : null,
    search: typeof search === "string" ? search.slice(0, 100) : "",
  };
  // Another link to this page starts it anew.
  return <Orders key={`${start.stage} ${start.search}`} start={start} />;
}
