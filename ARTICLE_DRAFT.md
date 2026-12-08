# ARTICLE DRAFT (Builder Center post, to be published by Saurab) - v2, unslopped

<!--
Requirements mapped: (a) overview/problem, (b) aha, (c) tip/resource, (d) learned +
would do differently, (e) cost of running, (f) category tag, (g) links (video TODO at
publish). All numbers below are measured on the shipped code. >500 words target met.
-->

## Discharge Companion: a hospital discharge letter, in plain English

**Category: #social-good (health)** · [live app](https://discharge-companion.amplify.app) · [code](https://github.com/SaurabBajgai/discharge-companion) · [demo video](VIDEO_LINK)

A hospital discharge letter is written by a clinician for the next clinician. Then it is
handed to the least prepared person in the room: a relative who has to get the tablets
right that same night. It is full of abbreviations (PRN, TDS, INR), four-syllable words
(anticoagulation, haemodynamically), and sentences that run thirty-plus words. I have
worked around healthcare data systems for years, and the gap is always the same: the data
is there, the comprehension is not.

Discharge Companion answers one question: what does this letter actually mean, and what
do I do in the next 48 hours? You paste the letter. The app counts the long medical words,
scores how hard it reads, translates the jargon with a table that shows every swap, splits
the buried sentences, derives a 48-hour checklist from the letter's own content (follow-up
dates, blood thinner questions, sugar monitoring), and drafts the questions to take to the
follow-up appointment. A sample letter is included, synthetic and labelled fictional, so
you can try it on nothing real.

### The aha: my metric fought back

I built the readability engine before any interface, because I wanted the demo to stand on
numbers. Then the numbers did something I did not expect. The first pass replaced jargon
the way a helpful person would: "anticoagulation" became "blood thinning treatment",
"phlebotomy" became "blood tests". And the Flesch-Kincaid grade went UP, from 15.3 to 16.8.

The reason is arithmetic. The grade weights words-per-sentence heavily. Plain words are
usually longer than clinical shorthand; three honest words replace one clumped coinage,
and the sentence carrying them gets longer while its syllables drop. My "plain English"
was easier to read and scored harder to read.

That failure shaped the product. The pass now does three things and reports all three
honestly: it lists every jargon term it swapped, it counts the long medical words (28 to
20 on the sample letter), and it breaks the sentences that semicolons were hiding. On the
sample, the readability score moves from 22 to 33, where higher is easier, and the grade
moves from 15.3 to 14.3. The full sentence-level rewrite, the one that reaches grade 8, is
an AI step, and it ships behind a feature flag: the organisers have not yet ruled on
separately-billed services, and I was not willing to let the demo depend on an unanswered
billing question. The AI prompt is pinned in the repo: rephrase only, keep every dose and
date exactly, never advise.

### The second aha: privacy as an architecture, not a promise

There is no database. No accounts. The readability engine, the translation table and the
checklist builder are pure modules that run in the browser. A pasted letter exists inside
the tab and then it is gone. When people paste something sensitive, the only answer that
holds under scrutiny is "it never left your browser". The AI route, when enabled, rewrites
in memory and stores nothing, and that is written in the code, not just the copy.

### A tip for the community

Test your "AI app" with the AI switched off, before you build the interface. Write the
deterministic core as a pure module, and smoke it from the CLI: with Node 24 you can run a
TypeScript file directly with `node --experimental-strip-types`. If the product still
produces a measurable result, you have a product; if it collapses into an API call, you
have a wrapper. The second tip is operational: Builder Center's project forms use AWS
Cloudscape components, and scripted clicks silently do nothing on them. Budget one manual,
human pass for the modal buttons and the tag picker instead of fighting the framework.

### What I learned, what I would do differently

Metrics lie when you read only one of them. I shipped a feature because a number went
down, and had to walk it back the same day when a second number went up. Read the
arithmetic before you trust the score. I would also deploy on day one every time: this was
the week I connected a GitHub repo to Amplify Hosting in the console, and a live URL
changed how I thought about every commit afterwards. Next 16's new Cache Components also
rejected two habits I had used for years in route handlers, a useful reminder that the
framework moved under everyone this year. And I would budget for a real contrast check
early: my first slate-on-grey palette passed my eye and failed the maths.

### What it costs to run

£0.00 so far. One Next.js app on AWS Amplify Hosting's free tier (1,000 build minutes a
month and 15 GB of transfer in the first year; a demo and a judge audience fit with room
to spare), no database, no paid services. The disabled AI route, if it is ever cleared,
would cost a fraction of a penny per rewrite at Nova Micro list prices. A hundred demo
rewrites would still round to about a tenth of a penny.

*Made for the AWS Amplify "Your Ideas" competition. Not medical advice: the tool explains
the words; the care team decides the care.*
