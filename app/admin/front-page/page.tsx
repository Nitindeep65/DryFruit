"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FrontWords } from "@/lib/front-words";
import { askAdmin } from "../admin-fetch";
import { Loading, PageTitle, Problem } from "../parts";
import { useFresh } from "../use-fresh";
import { useKept } from "../use-kept";
import { FrontForm } from "./front-form";

type Saved = { front: FrontWords; festivalNow: string | null };

/** The words at the top of the front page, which the owner changes here. */
export default function FrontPagePage() {
  const [saved, setSaved] = useKept<Saved>("front page");
  const [problem, setProblem] = useState("");
  /** Goes up with each save, so that an answer from before it is not shown as the newest. */
  const saves = useRef(0);

  const load = useCallback((quiet = false) => {
    const before = saves.current;
    askAdmin<Saved>("/api/admin/settings").then(
      ({ front, festivalNow }) => {
        if (before !== saves.current) return;
        setSaved({ front, festivalNow });
        setProblem("");
      },
      (error: Error) => { if (!quiet) setProblem(error.message); }
    );
  }, [setSaved]);
  useFresh(useCallback(() => load(true), [load]));
  useEffect(() => {
    const timer = setTimeout(() => load(), 0);
    return () => clearTimeout(timer);
  }, [load]);

  return (
    <div className="space-y-6">
      <PageTitle title="Front page" text="The first words that a shopper reads. What you save here is in the shop at once." />
      {problem ? <Problem text={problem} onRetry={() => load()} /> : !saved ? <Loading what="the front page" /> : (
        <FrontForm
          saved={saved.front} festivalNow={saved.festivalNow}
          onSaved={(front) => {
            saves.current += 1;
            setSaved((now) => now && { ...now, front });
          }}
        />
      )}
    </div>
  );
}
