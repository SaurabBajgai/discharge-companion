# Discharge Companion

**A hospital discharge letter is written for the clinician who wrote it — not for the person
who will hold the pillbox at 11pm.** Discharge Companion turns the letter into plain English
for family carers.

Paste the discharge letter and get:

- **Live readability meter** — Flesch Reading Ease and Flesch–Kincaid grade level,
  computed before and after the jargon pass. You see the reading level drop, on screen.
- **Jargon translation** — a rule-based first pass (60+ UK-clinical terms: `PRN → when
  needed`, `anticoagulant → blood thinner`, `bilateral knees → both knees`), each with a
  one-line meaning.
- **48-hour checklist** — what the family actually needs to do first, derived from the
  letter (follow-up dates, blood thinner safety questions, sugar monitoring questions).
- **Questions to ask at the follow-up** — including letter-specific ones.

Privacy-first, by design: the readability engine, translation table and checklist builder
all run **in your browser**. Nothing you paste is uploaded, and nothing identifiable is
stored. The app never gives medical advice: it explains words and points back to your
care team.

## Status

Entry in the AWS Builder Center **"Amplify Your Ideas"** hackathon (Dec 2026 – Jan 2027).

| Hackathon requirement | Status |
| --- | --- |
| Web app on AWS Amplify (free tier) | planned — next step |
| Built with the AWS Agent Toolkit Amplify skill | planned — proof to be attached |
| Live public URL | pending |
| Public repo + README | this repo |
| Demo video < 3 min | pending |
| 500+ word article on Builder Center | pending |
| Category tag | #social-good (health) |

## Architecture plan

- **Frontend + rules engine (shipped):** Next.js 16 / React 19 / Tailwind 4.
  `lib/readability.ts` — deterministic Flesch engine; `lib/jargon.ts` — auditable
  translation table; checklist derived from the letter with regexes.
- **AI rewrite (shipped, flag-off):** `app/api/rewrite/route.ts` — Amazon Bedrock
  (Nova Micro default) behind `NEXT_PUBLIC_BEDROCK_ENABLED=1`; safety-pinned system
  prompt (rephrase only, doses exact, never advise). The rule-based pass carries the
  demo; the AI lands behind an env var when costs/permissions are cleared.
- **Data:** none required for the core loop. No accounts, no PII storage.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000, paste a letter (use "Load sample (fictional)" — the sample
is synthetic), watch the reading level drop.

## License

MIT — see [LICENSE](./LICENSE).
