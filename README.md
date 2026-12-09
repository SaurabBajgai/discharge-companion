# Discharge Companion

![Discharge Companion: hard words marked in a hospital letter, and the same letter in plain words](docs/cover/cover.png)

**When a patient leaves hospital, the family gets a letter written for the next doctor.
Discharge Companion helps the family read it.**

Paste the hospital discharge letter. The app:

- **Marks each hard word** in the letter, like a highlighter pen. Tap a marked word to
  see what it means. Switch to **Plain words** to read the letter with each hard word
  changed to an everyday word.
- **Works for UK and US letters.** One switch changes the word list, the emergency
  number (999 or 911), the family doctor (GP or primary care doctor) and the reading
  level scale.
- **Measures how hard the letter is to read**, before and after the change. It uses the
  Flesch Reading Ease and Flesch-Kincaid formulas.
- **Makes a 48-hour checklist** from the letter: questions about blood thinners and
  questions about blood sugar.
- **Dates to remember:** finds one-off dates in the letter ("review in 3 weeks", "BMP in
  1 week", the last day of a course of tablets) and saves them as calendar reminders in
  one `.ics` file. Each reminder says who to contact, why (the letter's own words) and
  what to ask. Repeating things (daily, monthly) are left out. The file is made on the
  device. Nothing is sent.
- **Writes questions** to take to the follow-up appointment.

The letter stays in your browser. The app has no database and no accounts. It does not
give medical advice. It explains the words, and it sends you back to your care team.

**Live app:** https://discharge-companion.amplify.app

## How to use

The same steps play as a short demo on the app's first page, on a desktop frame and a
phone frame. The letter in the pictures is made up.

**1. Paste the letter, or try a sample.** Pick UK or US. The page shows how hard the
letter is to read.

![Step 1: the letter pasted, the UK and US switch, and the reading level, on a desktop and a phone](docs/showcase/step-1.webp)

**2. Tap a marked word to see what it means.** Then switch to **Plain words** to read
the whole letter in everyday words.

![Step 2: hard words marked in yellow, and the meaning of TDS shown below the letter](docs/showcase/step-2.webp)

**3. Add the dates to your calendar.** Each reminder says who to contact and why.

![Step 3: Dates to remember, with one reminder for the last day of the tablets and one for the nurse review](docs/showcase/step-3.webp)

## What the rules do to the sample letters

Both sample letters are made up. These numbers come from `npm run test:engine`.

| Sample | Reading level | Reading ease (higher is easier) | Long medical words | Words marked |
| --- | --- | --- | --- | --- |
| UK | US grade 15.3 to 14.1 (reading age 20 to 19) | 21.9 to 35.8 | 28 to 17 | 28 |
| US | US grade 11 to 10.2 | 38.1 to 48.5 | 21 to 15 | 29 |

The rules change words. They do not make sentences shorter, so the grade moves only a
little. The optional AI rewrite (below) also makes sentences shorter.

## How it works

| Part | File | What it does |
| --- | --- | --- |
| Word list | `lib/jargon.ts` | 128 entries. Each entry has the term, the plain word, a short note, and an optional `uk` or `us` tag. One scan of the letter finds every term. |
| UK and US settings | `lib/locale.ts` | Emergency number, family doctor, reading level words. |
| Reading meter | `lib/readability.ts` | Flesch Reading Ease and Flesch-Kincaid grade. No dependencies. |
| Checklist and questions | `lib/checklist.ts` | Simple rules on the letter text. |
| Dates to remember | `lib/dates.ts`, `lib/ics.ts` | Finds one-off dates, plans reminders, writes the `.ics` file (RFC 5545). |
| How-to-use demo | `lib/demo.ts`, `app/_components/Demo.tsx` | The steps and their timing, and the two frames. The frames show the real page parts, fed by the real engine. |
| Sample letters | `lib/samples.ts` | One UK letter and one US letter. Both are made up. |
| Page | `app/page.tsx`, `app/_components/` | The highlighter, the switches, the checklist. |
| AI rewrite (optional) | `app/api/rewrite/route.ts` | Amazon Bedrock (Nova Micro). Off by default. |

Safety rules in the code:

- **Numbers never change.** The rules do not touch doses, dates or times. A test checks
  that every number in each sample letter is still there after the change.
- **The rules check the AI.** If the AI rewrite loses a number from the letter, the page
  shows a warning with that number.
- **No dashes and no advice** in the text the page shows. The test checks for dashes.

## Run it on your computer

You need Node.js 22 or later.

```bash
npm install
npm run dev          # open http://localhost:3000
```

Try a sample: open http://localhost:3000/?sample=uk or http://localhost:3000/?sample=us

Checks to run before you push:

```bash
npm run test:engine  # safety rules and the numbers in the table above
npm run lint
npm run build
```

To make the "How to use" pictures again after a change to the page (needs Google
Chrome), start the app with `npm run build && npm run start`, then in a second terminal:

```bash
npm run screenshots  # writes docs/showcase/step-1.webp to step-3.webp
```

Open one step of the demo and hold it still: http://localhost:3000/?demo=2

### Turn on the AI rewrite (optional)

The AI rewrite sends the letter to Amazon Bedrock. It is off by default, so the page
works with no AWS account. To turn it on, set these when you build:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_BEDROCK_ENABLED` | `1` |
| `BEDROCK_MODEL_ID` | Optional. Default `amazon.nova-micro-v1:0` |
| `BEDROCK_REGION` | Optional. Default `eu-west-2` |

The server role needs the `bedrock:InvokeModel` permission for that model. See
`DEPLOY.md`.

## Hackathon

This is an entry in the AWS Builder Center **Amplify Your Ideas** hackathon
(December 2026 to January 2027), category **#social-good**.

## License

MIT. See [LICENSE](./LICENSE).
