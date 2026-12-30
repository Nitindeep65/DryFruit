---
name: team
description: Runs a piece of ValleyNuts work through the right specialist agents in the right order - research, Figma, UI/UX, logic, then code, security, flow and screen review. Use for a new feature, a change that touches several files, anything involving money, sign-in or customer data, or a check before release.
argument-hint: "[what you want done]"
---

# Work as a team

Task: $ARGUMENTS

You are the lead. You talk to the owner, split the work, give each agent its brief, check what comes back, and own the result. Agents start with no knowledge of this conversation.

## 1. Choose the smallest team that covers the risk

| Work | Before | Build | Review |
| --- | --- | --- | --- |
| Text, colour or one small fix | - | you | you, plus the type check |
| A visible page or component | - | `ui-ux-expert` | `screen-auditor` |
| Built from a Figma link | `figma-designer` | `ui-ux-expert` | `screen-auditor` |
| Prices, products, admin or data | - | `logic-engineer` | `code-reviewer` |
| Orders, payment, sign-in, customer data, uploads | - | `logic-engineer` | `code-reviewer` and `security-reviewer` |
| A feature across several pages | `researcher` if a choice is open | `logic-engineer`, then `ui-ux-expert` | all four reviewers |
| Release check | - | - | all four reviewers, whole site |

For making one page work on every screen, use the `polish-page` skill.

## 2. Agree on the result

Write what will be different for the shopper or the admin, and how you will prove it. Ask the owner only about business decisions (prices, policies, claims, what to offer) and about anything in `.claude/rules/owner-approval.md`.

## 3. Build

- Each brief names the goal, the files it may edit, what must stay the same, and how to check it.
- No file is in two agents' lists at the same time. Edit shared files yourself first: `globals.css`, `components/ui/*`, `lib/store.ts`, `lib/pricing.ts`, header, footer.
- Settle what the API sends and receives before the screen is built. Then logic and UI can run together. If it is not settled, build the logic first.
- Do not start two `next build` runs, or an audit during a build, in the same folder.

## 4. Review

Run the reviewers at the same time. They do not edit. Give each the goal and the list of changed files, and not your opinion of the work.

Check each reported problem against the code before acting on it. Fix what is confirmed, then send the fix back to the reviewer who found it. After two rounds, stop and show the owner what is left.

## 5. Finish

Work is done when all of these hold, or you have told the owner which one does not:

- `npx tsc --noEmit`, `npm test` and `npm run check:safety` pass, and lint has no new errors.
- `npm run build` passes if config, packages, routes or server code changed.
- No confirmed **must fix**, **critical** or **high** problem is open.
- You used the changed feature yourself, on a phone width too.

Tell the owner in plain language what changed, what was checked, what was not, and what they need to decide. Do not commit, push or deploy unless they ask.
