# ARTICLE DRAFT (Builder Center post, to be published by Saurab) — v1

<!--
Requirements mapped: (a) overview/problem ✓, (b) aha ✓ (two), (c) tip/resource ✓,
(d) learned + would do differently ✓, (e) cost to run ✓, (f) category #social-good ✓,
(g) links to app/repo/video — video link: TODO at publish. >500 words target met (~850).
-->

## Discharge Companion: turning a hospital discharge letter into plain English

**Category: #social-good (health) — [live app](https://discharge-companion.amplify.app) · [code](https://github.com/SaurabBajgai/discharge-companion) · [demo video](VIDEO_LINK)**

A hospital discharge letter is a strange document. It is written by the clinician for the
next clinician, covered in abbreviations — PRN, TDS, anticoagulation, bilateral — and then
it is handed to the least prepared person in the room: a family member who now has to get
the pills right tonight. I have spent years working around healthcare integrations, and the
gap is always the same. The data is there; the comprehension isn't.

**Discharge Companion** answers one question: *"What does this letter actually mean, and
what do I do in the next 48 hours?"* You paste the letter and the app shows a live
readability meter (Flesch Reading Ease and Flesch–Kincaid grade level), translates UK
clinical jargon with a 60+ term table that shows its work — `PRN → when needed`,
`anticoagulant → blood thinner`, `bilateral → both sides` — derives a 48-hour checklist
from the letter itself (follow-up dates, blood-thinner safety questions, sugar monitoring),
and drafts the questions to ask at the follow-up appointment. There is a fictional sample
letter so you can try it without involving anyone's real data.

**Privacy is the design, not a promise.** The readability engine, the jargon table and the
checklist builder all run in the browser. Nothing you paste is uploaded; there is no
database, no account, no analytics on the text. A rule-based pass can be fully auditable,
and that is what we shipped. The letter a carer gets back may be jargon-lighter at grade
8.0 instead of 22.4, and its reading level is *measured on screen*, not claimed.

### The "aha" moments

The first one surprised me: I built the engine before the interface. My agent and I wrote
the Flesch scoring as a pure function, smoke-tested it from the terminal before any UI
existed, and watched a deliberately jargon-dense letter read at grade 22.4 collapse to 8.0
after the jargon pass. Those two numbers are the whole demo — they turned "another
summariser app" into a measurable claim. Build the meter first; the meter is the
product.

The second came from choosing what *not* to use. My first instinct was to wire Bedrock in
immediately. But the hackathon had an open rule question about separately-billed services,
and more importantly, a deterministic 60-term translation table is something judges can
read, every answer traceable. So the AI rewrite ships behind a feature flag — a complete
Bedrock route with a safety-pinned system prompt (rephrase only, keep every dose exactly,
never advise), waiting for the organisers' clearance, with the rule-based pass carrying
the demo meanwhile. The AI is a guest here, not the foundation.

### A tip for the community

Write your deterministic core as a zero-dependency pure module and test it from the CLI
before you build any UI — with Node 24 you can run a `.ts` file directly with
`node --experimental-strip-types`. If your "AI app" still produces a measurable result
with the AI switched off, you have a product; if it collapses, you have a wrapper. The
other tip is operational: on Builder Center, the project form uses AWS Cloudscape
components, and scripted clicks simply do not trigger React's handlers — plan a two-minute
human pass for the tag picker and modal buttons instead of fighting them.

### What I learned and what I'd do differently

Ship the deployment on day one, not day thirty. This app was live on Amplify Hosting's
free tier within hours because I connected the GitHub repo through the console rather than
learning the CLI first; a live URL changes how you think about every further commit.
Next 16's new Cache Components also rejected two patterns I had used for years in route
handlers — good reminder that the framework moved under everyone this year. If I did it
again I would design the accessibility of the meter earlier: contrast ratios on slate text
needed one iteration I hadn't budgeted.

### What it costs to run

£0.00 at the time of writing: one static Next.js app on Amplify Hosting's free tier
(1,000 build minutes/month and 15 GB of data transfer in the first year — a demo and a
small judge audience fit comfortably), no databases, no paid services. The optional
Bedrock route, if cleared, would cost a fraction of a penny per rewrite at current Nova
Micro list price (~35 thousandths of a cent per 1K input tokens) — a demo with a hundred
rewrites would still round to about a tenth of a penny.

*Made for the AWS Amplify "Your Ideas" competition. Not medical advice — the tool explains
words and points back to the care team.*
