/** Words that need a paper or a source before a customer may read them. The rule is .claude/rules/claims.md. */
const NEEDS_PROOF = [
  /\blab[- ]?(tested|test|reports?)\b/i,
  /\baflatoxins?\b/i,
  /\bfssai\b/i,
  /\b(iso|haccp|gmp|usda)\b/i,
  /\borganic\w*/i,
  /\bGI[- ]tag\w*/i,
  /\bexport[- ](quality|grade)\b/i,
  /\bno (added |artificial )?(\w+ (or|and) )?(preservatives|chemicals|additives)\b/i,
  /\b(sourced )?direct(ly)? from\b[^.,;]*/i,
  /\b100 ?%/,
  /\bbest\b(?![- ]?(before|sellers?|eaten|kept))/i,
  /\bpurest\b/i,
  /\bguarantee\w*/i,
  /\bstrict quality\b[^.,;]*/i,
  /\b(cures?|heals?|prevents?|treats?|boosts?|boosters?|detox\w*|immunity|superfoods?)\b/i,
  /\bgood for (the |your )?(heart|brain|skin|hair|bones?|memory|muscles?|sleep|weight)\b/i,
  /\b(heart|brain)[- ](health\w*|food)\b/i,
];

/** The words in a text that the shop cannot prove yet, as they stand there. */
export function unprovenWords(...texts: (string | null | undefined)[]): string[] {
  const text = texts.filter(Boolean).join("\n");
  return [...new Set(NEEDS_PROOF.flatMap((words) => text.match(words)?.[0].trim() ?? []))];
}
