/**
 * The code that shows Google that the shop is the owner's. Google gives a whole line, <meta name="google-site-verification"
 * content="…" />, so the owner may paste that or only the code. Null when there is no such code in the text.
 */
export function googleCodeFrom(text: unknown): string | null {
  if (typeof text !== "string" || text.length > 500) return null;
  const inLine = /content\s*=\s*["'“”]?([^"'“”\s>]+)/i.exec(text)?.[1];
  const code = (inLine ?? text).trim().replace(/^google-site-verification=/, "");
  return /^[\w-]{30,100}$/.test(code) ? code : null;
}
