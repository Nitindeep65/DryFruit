---
name: polish-page
description: Audit and improve one or more ValleyNuts pages for every screen size, touch and accessibility, then verify the result. Use when asked to make a page responsive, mobile friendly, polished or compatible with all devices.
argument-hint: "[page path, e.g. /checkout]"
---

# Polish a page

Pages to work on: $ARGUMENTS

If none are given, use this order, which follows the path to a purchase: `/checkout`, `/product/<slug>`, `/shop`, `/`, then the rest.

1. **Measure.** Start the site if it is not running. Run the `screen-auditor` agent on the pages, or run the audit yourself for a single page. Keep the output as the baseline.
2. **Plan.** Group problems by the file that causes them. Fix shared causes first: `globals.css`, `components/ui/*`, header, footer, cart drawer. One fix there often clears the same problem on every page.
3. **Fix.** For one or two files, make the change directly. For several independent pages, run one `ui-ux-expert` agent per page, each with its own list of files and no file in two lists. Make shared-file changes yourself before starting them.
4. **Review.** If anything under `app/api`, `lib`, the cart or checkout changed, run `code-reviewer` and `security-reviewer` and resolve what they find.
5. **Verify.** Run the audit again on every page that uses a changed file, plus `npx tsc --noEmit` and `npm run lint`. Compare with the baseline: nothing that passed before may fail now. Use the page as a shopper would at 390px wide.
6. **Report.** Before and after per page, what is still open, and what was not checked. Commit only if asked.
