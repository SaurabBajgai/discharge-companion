# ARTICLE DRAFT (Builder Center post, Saurab publishes it)

<!--
Rules check: overview and problem, why it matters, aha, tip or resource, what I learned
and would do differently, cost to run, category tag, links. Target: 500+ words.
Before you publish:
  1. Run `npm run test:engine` and check that the numbers below still match.
  2. Check the Amplify free tier terms for your account (they changed in 2025).
  3. Check that the Content Security Policy is on the live site.
  4. Put in the video link.
Keep this file free of dashes used as punctuation.
-->

## Discharge Companion: your hospital letter, in plain words

**Category: #social-good** · [Live app](https://discharge-companion.amplify.app) ·
[Code](https://github.com/SaurabBajgai/discharge-companion) · [Demo video](https://youtu.be/D3kUQm15LLQ)

### The problem

When a patient leaves hospital, they get a discharge letter. A doctor writes it for the
next doctor. Then the hospital gives it to the person who is least ready to read it: a
son or daughter who must get the medicines right that same night.

The letter is full of short forms like PRN, TDS and INR. In the US it says BID, NPO and
PCP. It has long words like "anticoagulation" and "haemodynamically". Many sentences have
more than 25 words. I work on healthcare software, and I see the same gap again and
again. The data is there. The understanding is not.

### What I built

Discharge Companion answers two questions: what does this letter mean, and what do I do
in the next 48 hours?

You paste the letter. The app marks each hard word, like a highlighter pen on paper. Tap
a marked word to see what it means. Press **Plain words** and the letter shows each hard
word changed to an everyday word, marked in green. A switch at the top changes between
UK and US letters. The switch changes the word list, the emergency number (999 or 911),
the family doctor (GP or primary care doctor) and the reading scale.

The app also measures how hard the letter is to read, before and after. It makes a
48-hour checklist from the letter (the follow-up date, questions about blood thinners
and blood sugar). It writes questions to take to the follow-up. Two sample letters are
included. Both are made up.

It also finds one-off dates, like "review in 3 weeks", and saves them as calendar
reminders. Follow-up reminders come a few days early, so there is time to check the
appointment is booked. Each one says who to contact and why, in the letter's own words.

### Aha 1: my score went the wrong way

I built the reading meter before the page, because I wanted the demo to stand on
numbers. Then the numbers surprised me. My first pass changed "anticoagulation" to
"blood thinning treatment". The letter was easier to read, but the grade went up.

The reason is maths. The Flesch-Kincaid grade counts words per sentence. Plain words
often need more words than one clinical term, so the sentences got longer. Now the app
shows three numbers, not one: long medical words (28 to 17 on the UK sample), reading
ease (21.9 to 35.8, higher is easier) and grade (15.3 to 14.1). I tell the truth about
the grade. Rules change words, not sentence length. Only a full rewrite makes the grade
fall a lot.

### Aha 2: a full stop changed a dose

When I cleaned up the code for this entry, I wrote a test that checks every number in
the letter after the change. It failed. An old rule put a space after each full stop, so
"2.5mg" became "2. 5mg". On a medicine list, that is a dangerous error. I removed the
rule and kept the test. Now the same check also guards the AI rewrite. If the AI loses a
number from the letter, the page shows a warning. In healthcare software, the test that
checks numbers is worth more than any clever feature.

### Privacy is the design

There is no database and there are no accounts. The word list, the meter and the
checklist run in the browser. The letter stays in the tab. The optional AI rewrite with
Amazon Bedrock is off in the live app.

I built the first version before I installed the AWS Agent Toolkit. Later, an AI agent
used its Amplify skill to check the repo. It found two gaps. My build settings were in
the file for the older Amplify, so we added `amplify.jsonc` for Gen 3. The page also had
no Content Security Policy. We added one, then ran a test script that tried to send text
to another site. The browser blocked it. Before that, "the letter stays in your browser"
was only my promise. The steps and results are in `docs/agent-toolkit.md` in the repo.

### A tip for the community

Test your "AI app" with the AI off. Write the core as plain modules and run them from
the command line first. Node.js can run a TypeScript file with
`node --experimental-strip-types`. If the product still gives a useful result, you have
a product. If not, you have a wrapper. Second tip: some Builder Center form buttons do
not respond to scripted clicks. Plan one manual pass for the tag picker and the dialogs.

### What I learned, and what I would do differently

One number can lie. Read the maths behind a score before you trust it. I would deploy on
day one again: a live URL changed how I thought about each commit. I would also write
the number test on day one, not at cleanup time. And I would check colour contrast
early. My first grey palette looked fine to me and failed the contrast check.

### What it costs to run

<!-- Check your AWS bill before you publish. -->
$0 so far. The app is one Next.js app on the AWS Amplify Hosting free tier, with no
database and no paid services. The AI rewrite is off, so it costs nothing.

*Made for the AWS Amplify Your Ideas competition. This is not medical advice. The app
explains the words. The care team decides the care.*
