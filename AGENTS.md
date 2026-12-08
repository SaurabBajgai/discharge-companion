<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project: Discharge Companion (AWS Amplify "Your Ideas" hackathon entry)

State, next steps, and hard rules for any harness picking this up. Full decision log
in `GRILL.md`; deploy steps in `DEPLOY.md`; article in `ARTICLE_DRAFT.md`; video plan
in `VIDEO_SCRIPT.md`.

**What it is:** paste a hospital discharge letter, get a plain-English first pass, a
live readability meter (Flesch engine, `lib/readability.ts`), a jargon translation
(`lib/jargon.ts`, auditable table), a 48-hour checklist and follow-up questions, all
client-side. Bedrock rewrite exists behind `NEXT_PUBLIC_BEDROCK_ENABLED` (see
`app/api/rewrite/route.ts`; flag-off default until organisers clear billing).

**Live:** https://discharge-companion.amplify.app (Amplify Hosting, auto-builds on
push to `main`). Verify after every push:
`curl -s -X POST <url>/api/rewrite -d '{}'` must return 424 JSON while the flag is off.

**Commands:** `npm run dev` (localhost:3000), `npm run build` must pass before any
push, engine smoke test:
`node --experimental-strip-types` on a script importing `lib/readability.ts`.

**Hard rules (do not break):**
1. No storage, no upload of pasted letters. Privacy is the design.
2. Never medical advice; explanation only; disclaimer stays in the footer.
3. Fixtures are synthetic and labelled fictional. No real patient data, ever.
4. Hackathon requirements: repo public + MIT; article ≥500 words with cost-to-run;
   demo video <3 min with the spoken competition mention; category tag #social-good;
   Agent Toolkit Amplify skill proof attached at publish.

**Environment quirks:** Next 16 Cache Components rejects `export const runtime` in
route handlers. Next-managed blocks above this section are re-added by `next dev`;
keep them. Builder Center forms need real clicks for some React handlers; scripted
`Element.click()` fails silently there.

**Remaining before publish (Jan 15 target):** Agent Toolkit proof (install, run the
Amplify skill, screenshot), category tag click, record video per `VIDEO_SCRIPT.md`,
publish the article, only then hit Publish on the entry. Publish = final submission.
