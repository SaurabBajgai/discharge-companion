# Builder Center project page: text to paste

Saurab pastes these into the project form on Builder Center. Field names can be
different on the form. Match by meaning. All claims below are checked against the code
and `npm run test:engine`.

## Title

Discharge Companion: your hospital letter, in plain words

## Short description (the line on the projects list)

Paste a hospital discharge letter. Each hard word is marked like a highlighter pen. Tap
a word to see what it means, or switch to plain words. Works for UK and US letters. The
letter stays in your browser.

## Cover image

`docs/cover/cover.png` (1600 x 900). If the form wants a smaller file, use
`docs/cover/cover.jpg`.

## More images (if the form allows a gallery)

1. `docs/showcase/step-1.webp`: the letter, the UK and US switch and the reading level,
   on a desktop and a phone.
2. `docs/showcase/step-2.webp`: hard words marked, and the meaning of one word.
3. `docs/showcase/step-3.webp`: Dates to remember, ready to add to a calendar.

If the form does not take WebP files, make PNG copies with
`npm run screenshots -- --format=png --out=docs/showcase/png` (see the README).

All images show made-up sample letters only.

## Project description

**Who it is for.** When a patient leaves hospital, the family gets a discharge letter. A
doctor wrote it for the next doctor. It is full of short forms like TDS, INR and NPO,
and long words like "haemodynamically". The family must still get the medicines right
that same night.

**What it does.**

- Marks each hard word in the letter, like a highlighter pen. Tap a word to see what it
  means.
- **Plain words** view: the letter with each hard word changed to an everyday word.
- **UK / US switch**: changes the word list, the emergency number (999 or 911), the
  family doctor (GP or primary care doctor) and the reading scale.
- Measures how hard the letter is to read, before and after.
- Makes a checklist for the next 48 hours, and questions for the follow-up.
- **Dates to remember**: turns one-off dates in the letter ("review in 3 weeks") into
  calendar reminders. Each one says who to contact and why, in the letter's own words.
- A short demo on the first page shows the three steps on a desktop and a phone, using
  a made-up letter.

**Safety.** Numbers never change: a test checks every dose and date. The app explains
words. It does not give medical advice. An optional AI rewrite (Amazon Bedrock) is
checked by the same rules: if it loses a number from the letter, the page shows a
warning.

**Privacy.** No database, no accounts. The letter stays in the browser.

**Built with.** Next.js 16 on AWS Amplify Hosting (free tier). Optional Amazon Bedrock
(Nova Micro) for the full rewrite.

## Links

| Field | Value |
| --- | --- |
| Live app / endpoint | https://discharge-companion.amplify.app |
| GitHub repo | https://github.com/SaurabBajgai/discharge-companion |
| Demo video | https://youtu.be/D3kUQm15LLQ (2:09, public) |
| Article | (add after publishing `ARTICLE_DRAFT.md`) |

## Tags

- Category tag (pick exactly one): **#social-good**
- Topic tags (if the form allows more): #aws-amplify, #agent-toolkit, #data-privacy,
  #healthcare. Add #amazon-bedrock only if the AI rewrite is on in the live app.

## Before you press Publish

Publish is the final submission. Check each item:

- [ ] Agent Toolkit proof attached. The rules now say the Amplify skill must be
      "installed and used to build your app".
- [ ] Live app opens, and the `?sample=uk` and `?sample=us` links work.
- [ ] Repo is public, has the MIT licence and the README.
- [ ] Video is under 3 minutes and says the competition name out loud.
- [ ] Article is published, has 500+ words, and has the cost section.
- [ ] Category tag #social-good is set (click it by hand; scripted clicks do not work on
      this form).
