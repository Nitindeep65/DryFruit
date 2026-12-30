#!/usr/bin/env node
/**
 * Tells Bing and the other IndexNow search engines (Bing also feeds ChatGPT and Copilot) which
 * pages are new or changed. Google does not take part: there, use Search Console.
 *
 *   node scripts/tell-search-engines.mjs                      shows what would be sent, sends nothing
 *   node scripts/tell-search-engines.mjs --send               sends every page of the live sitemap
 *   node scripts/tell-search-engines.mjs --send /blog/x /shop sends only these pages
 *
 * Only public page addresses of the live shop are sent. Run it after a deploy that changed pages, not
 * every day. The key below is not a secret: the same text must be readable at /<key>.txt on the shop.
 */
const SITE = "https://www.valleynuts.shop";
const KEY = "1d21756287436f296d5a42967b57a079";

const args = process.argv.slice(2);
const send = args.includes("--send");
const chosen = args.filter((arg) => arg.startsWith("/"));
const get = (url) => fetch(url, { signal: AbortSignal.timeout(20_000) });

const pages = chosen.length > 0
  ? chosen.map((path) => new URL(path, SITE).href)
  : [...(await (await get(`${SITE}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);

console.log(`${pages.length} pages:\n${pages.join("\n")}\n`);
const keyFile = await get(`${SITE}/${KEY}.txt`);
const ready = keyFile.ok && (await keyFile.text()).trim() === KEY;
if (!ready) console.log("The key file is not on the live shop yet. Deploy first, then run this again.");
if (!send) console.log("Nothing was sent. Add --send to send these addresses.");

if (send && ready) {
  const answer = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: pages }),
    signal: AbortSignal.timeout(20_000),
  });
  console.log(answer.ok ? `Sent. Answer: ${answer.status}` : `Refused: ${answer.status} ${await answer.text()}`);
}
process.exitCode = send && !ready ? 1 : 0;
