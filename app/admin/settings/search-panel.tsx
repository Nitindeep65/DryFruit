"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { googleCodeFrom } from "@/lib/search-code";
import { SHOP } from "@/lib/shop-facts";
import { askAdmin } from "../admin-fetch";
import { send } from "../orders/use-orders";
import { Panel } from "../parts";
import { fieldStyle, TextField } from "../products/form-parts";

const link = "font-semibold text-terracotta underline underline-offset-4";
const outside = { target: "_blank", rel: "noopener", className: link };
const address = <strong className="font-semibold [overflow-wrap:anywhere]">{SHOP.url}</strong>;

/** Connects the shop with Google Search Console. Only the owner can do it, because it needs a Google account. */
export function SearchPanel({ code, onSaved }: { code: string | null; onSaved: (code: string | null) => void }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!googleCodeFrom(text)) {
      setError(text.trim() ? "This is not the line from Google. It begins with <meta name=\"google-site-verification\"." : "Paste the line from Google here.");
      return document.getElementById("google-code")?.focus();
    }
    setBusy(true);
    try {
      const answer = await askAdmin<{ googleCode: string }>("/api/admin/settings", send("PUT", { googleCode: text }));
      onSaved(answer.googleCode);
      setText("");
      setError("");
      toast.success("Saved. Now press “Verify” at Google.");
    } catch (problem) {
      toast.error((problem as Error).message);
    }
    setBusy(false);
  };

  return (
    <Panel title="Be found on Google" text="Once, about 15 minutes, free of charge. Then you see what people search for, and Google hears of new pages.">
      <ol className="max-w-2xl list-decimal space-y-2 pl-5 text-base text-walnut marker:text-earth">
        <li>Open <a href="https://search.google.com/search-console" {...outside}>Google Search Console</a> and sign in with the Google account that should own the shop’s figures.</li>
        <li>Choose “URL prefix”, write {address} and press “Continue”.</li>
        <li>Choose “HTML tag” and press “Copy”.</li>
        <li>
          Paste the line here and save it.
          {code && <span className="mt-1 flex items-start gap-2 text-base"><Check className="mt-0.5 size-5 shrink-0 text-sage" aria-hidden="true" /> <span className="min-w-0">A code is in the shop. It has to stay there, because Google looks for it again.</span></span>}
          <form noValidate onSubmit={save} className="mt-2 grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <TextField id="google-code" label={code ? "Another line from Google" : "The line from Google"} error={error}>
              {(field) => <Input {...field} autoComplete="off" spellCheck={false} maxLength={500} placeholder={"<meta name=\"google-site-verification\" …"} value={text} onChange={(event) => { setText(event.target.value); setError(""); }} className={fieldStyle} />}
            </TextField>
            <Button type="submit" variant={code ? "quiet" : "cta"} size="xl" disabled={busy} className="sm:mt-[1.875rem]">{busy && <Loader2 className="animate-spin" />}Save the code</Button>
          </form>
        </li>
        <li>Go back to Google and press “Verify”.</li>
        <li>Open “Sitemaps” there, add <strong className="font-semibold">sitemap.xml</strong> and after it <strong className="font-semibold">feeds/blog.xml</strong>.</li>
      </ol>
      <p className="mt-4 max-w-2xl border-t border-border pt-4 text-base text-muted-foreground">
        For Bing, which ChatGPT also searches: open <a href="https://www.bing.com/webmasters" {...outside}>Bing Webmaster Tools</a> after that and choose “Import from Google Search Console”.
      </p>
    </Panel>
  );
}
