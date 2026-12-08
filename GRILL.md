# GRILL - design decisions for Discharge Companion

This records the implementation interview that shaped this build: the decisions,
the rejected branches, and what hangs off what. Written as rounds, the way the grill
runs: only questions whose prerequisites were settled. Facts came from the codebase
and the live platform; decisions came from the person.

## Round 1 - what are we actually building

**Q1: What is the actual objective?**
Not "another AI summariser". The entry scores on usefulness for a named user, and the
field already floods with summarisers. The objective: a measurable comprehension tool
for the one person a discharge letter is not written for, with the measurement on
screen.
**Decided:** comprehension tool for family carers, numbers visible, not vibes.
Rejected: clinician-side summariser (flooded direction, weaker story).

**Q2: Who is the user, exactly?**
The family member holding the pillbox the night their parent comes home. Not the
patient, not the GP. The carer-side framing is the moat against the generic "medical
AI assistant".
**Decided:** carer-side, UK, health household knowledge as context.

**Q3: What is out of scope on day one?**
Accounts, storage, multi-language, WhatsApp delivery, clinician review queue. The core
loop must work with zero backend writes.
**Decided:** strictly out of scope for v1; the hackathon demo lives or dies on the
core loop.

## Round 2 - how does it work

**Q4: AI-first or rules-first?**
Organisers had not cleared separately-billed services; the judge rubric rewards
originality and craft. A 60-term auditable translation table is original and readable;
a Bedrock wrapper is a wrapper.
**Decided:** rules-first, shipped and load-bearing. The AI rewrite ships behind a
feature flag with a safety-pinned prompt (rephrase only, doses exact, never advise).
Rejected: AI-only demo (brittle, depends on billing clearance, unverifiable jargon).

**Q5: Where does the text go?**
Browser. The Flesch engine, the jargon table, the checklist derivation: all
client-side. The only server call (Bedrock route) is flag-off by default and stores
nothing.
**Decided:** nothing pasted leaves the tab until the flag is deliberately raised.
Rejected: server-side processing by default (unneeded, weakens the privacy story).

**Q6: How is it deployed?**
No AWS CLI or credentials exist on this machine. The console route connects GitHub to
Amplify Hosting in minutes and stays on the free tier.
**Decided:** connect repo in the console; `amplify.yml` committed; auto-build on push.
Rejected: local CLI + IAM role dance (blocking, no benefit for a static core).

**Q7: What if Amplify's compute chokes on Next 16?**
It did not. The SSR route runs on compute. A static-export fallback is documented in
DEPLOY.md if a future dependency forces it.
**Decided:** keep SSR so the API route stays possible; verify every push with curl.

## Round 3 - what breaks

**Q8: Someone pastes a letter with real names.**
The UI says to strip identifiers first; nothing is stored or uploaded either way. The
sample letter is synthetic and labelled fictional.
**Decided:** advisory line up front, storage-free architecture as the real guarantee.

**Q9: What if the letter has no jargon?**
The meter still reports. The rewrite section says plainly that the pass found nothing
to change. Honesty over fake wins.
**Decided:** never pad results. A letter that reads fine is a letter that reads fine.

**Q10: Who decides the care?**
The app never advises. It explains words in the letter, points to the care team, and
the AI prompt hard-bans advice. The disclaimer sits in the footer of every render.
**Decided:** explain, never decide. This line is not negotiable and guards medical
safety and the platform's rules together.

**Q11: What does it cost?**
£0. Free tier covers builds and transfer for the judging period. The AI route, if
enabled, costs a fraction of a penny per rewrite at Nova Micro list price.
**Decided:** state real numbers in the article; cost is a required paragraph, not
boilerplate.

## Round 4 - how it is told

**Q12: What is the demo's anchor?**
Two numbers: grade 22.4 as sent, 8.0 after the pass, measured by the same engine the
user sees live.
**Decided:** the meter is the product on screen; the video and article lead with it.

**Q13: What stays human?**
Platform UI bits that ignore scripted events (tag picker): one verified manual pass at
publish, collected into a single named batch.
**Decided:** automation everywhere else; one honest manual step.

## Open items (not decided, blocking nothing)

- Organiser answer on separately-billed services (Bedrock route stays flag-off).
- Agent Toolkit proof screenshot (Saurab, one install).
- Category tag selection (Saurab, one click).

## Explicitly out of scope

Accounts, patient data storage, WhatsApp delivery, clinician flows, other languages,
real patient data in fixtures. Ever, for this entry.
