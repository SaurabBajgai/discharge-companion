# GRILL: design decisions for Discharge Companion

This records the implementation interview that shaped this build: the decisions,
the rejected branches, and what hangs off what. Written as rounds, the way the grill
runs: only questions whose prerequisites were settled. Facts came from the codebase
and the live platform; decisions came from the person.

## Round 1: what are we actually building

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
**Decided:** carer-side, UK and US, health household knowledge as context.

**Q3: What is out of scope on day one?**
Accounts, storage, multi-language, WhatsApp delivery, clinician review queue. The core
loop must work with zero backend writes.
**Decided:** strictly out of scope for v1; the hackathon demo lives or dies on the
core loop.

## Round 2: how does it work

**Q4: AI-first or rules-first?**
Organisers had not cleared separately-billed services; the judge rubric rewards
originality and craft. An open, checkable word table is original and readable;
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

## Round 3: what breaks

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

## Round 4: how it is told

**Q12: What is the demo's anchor?**
The highlighter, then three honest numbers from the same engine the user sees. UK
sample: long medical words 28 to 17, reading ease 21.9 to 35.8, grade 15.3 to 14.1.
US sample: long medical words 21 to 15, reading ease 38.1 to 48.5, grade 11 to 10.2.
Source: `npm run test:engine`.
**Decided:** never claim a number that the engine did not print. An earlier script
claimed "22.4 to 8.0" for the rules pass. That was wrong and is removed.

**Q13: What stays human?**
Platform UI bits that ignore scripted events (tag picker): one verified manual pass at
publish, collected into a single named batch.
**Decided:** automation everywhere else; one honest manual step.

## Round 5: cleanup before publish

**Q14: What is the visual theme?**
Options: Highlighter, Kitchen table, two-column Dictionary.
**Decided:** Highlighter. Hard words get a yellow marker. Tap a word to see its meaning.
The Plain words view shows the replacement words with a green marker. It adds a feature,
not only a style.

**Q15: UK only, or UK and US?**
**Decided:** both, with a manual switch. Auto-detect from the browser language waits
until there is a need. Entries without a locale tag apply to both. `od` is UK only,
because in US notes "OD" can mean the right eye.

**Q16: Turn on Bedrock?**
There is a use case: rules change words, but only a rewrite makes sentences shorter.
**Decided:** keep it ready behind the flag, with a consent line and a number check on
the AI output. Turn it on when the organisers allow separately billed services.

**Q17: Text style?**
**Decided:** Simple English everywhere. No dashes used as punctuation. The engine test
fails if the page text has an em dash or en dash.

## Round 6: dates to remember (calendar reminders)

The idea: find each one-off thing the family must do later (a review, a blood test, a
clinic visit) and let them put it in their calendar. The event body says who to contact
and why, so the reason is still clear weeks later.

**Q18: Which items get an event?**
**Decided:** one-off dated items ("review in 3 weeks", "BMP in 1 week") and end-of-course
dates. Repeating items (daily, monthly, QDS, BID) get no event. Items tied to another
event ("NPO after midnight before the echocardiogram") get no event, because the date is
not known. "Only if" items ("call PCP if weight increases by more than 3 lb") get no
event. They go in the body of the nearest contact event as "The letter also says to call
if: ...".

**Q19: What date do we count from?**
**Decided:** one date field, "Date you left hospital". It is filled from the letter if
the letter has a discharge date, else today. The user can change it, and every date moves
with it. Never guess quietly.

**Q20: How does an event get into the calendar?**
**Decided:** one `.ics` file made in the browser. No Google or Outlook links, because those
put the event text in a URL to a third party (hard rule 1).

**Q21: When does the event fire?**
**Decided:** a "check it is booked" day before the due date: 7 days before for items 2 weeks
or more away, 2 days before for shorter ones. All day, with an alert at 9:00. Title like
"Check: nurse review due about 29 Dec".

**Q22: What is in the event body?**
**Decided:** a fixed Simple English template: who to contact; why (the letter's words
unchanged, then the plain words); what to ask (2 or 3 questions); what to have ready (the
letter, the medicine list, the phone number from the letter); footer "Made by Discharge
Companion. Not medical advice." Never the patient name, hospital name, ID numbers or the
full letter. One line before the download: "This saves a short note to your calendar app."

**Q23: Does the user check items first?**
**Decided:** yes. A list with a tick box per item (on by default), a date and a title the
user can change, and one "Add to calendar (N)" button. Nothing is added by itself. If no
item is found, the page says so plainly.

**Q24: Is this in the hackathon entry?**
**Decided:** yes, if it is built and tested by about 20 Dec. If not, it waits for the
finalist revision week.

**Q25: End-of-course dates, when the letter does not say the start day?**
The UK sample says "co-amoxiclav ... for a further 5 days" but not which day the tablets
started in hospital. Counting from discharge can be up to 5 days late.
**Decided:** keep them, and mark them as a guess. The body says: "The letter does not say
which day the tablets started. Check the pharmacy label or ask the pharmacist."
**Changed when built:** the title says "last day on or before Sat 12 Dec", not "about".
A 5-day course that starts on the day the patient leaves ends on day 5, which is 4 days
later. If it started in hospital, it ends earlier. So the date is the latest possible
last day, and "on or before" is true where "about" was one day late.

**Q26: Who to contact, per item?**
**Decided:** a fixed table. GP or PCP follow-up: the GP practice or primary care office.
Blood test: the GP practice or primary care office, to ask where to have it. Named clinic:
the hospital clinic named in the letter. "Review" with no name: the hospital team on the
letter, or the GP or PCP if not sure. No phone number in the event; the letters have none.

**Q27: Date format and weekends?**
**Decided:** UK "Mon 29 Dec", US "Mon, Dec 29". A check day on a Saturday or Sunday moves
to the Friday before. The due date does not move.

**Q28: Where on the page?**
**Decided:** a new section "Dates to remember" after "The next 48 hours". The old checklist
line "The follow-up is in N weeks. Book it now." becomes "See Dates to remember below."

**Q29: Rules or AI to find the items?**
**Decided:** rules now, in a new `lib/dates.ts`. AI is the next step, for later, as a paid
plan (see "Later" below). Only documented now.

**Q30: Two items on the same day?**
**Decided:** one event per item. No merging.

**Q31: What proves it works?**
**Decided:** `test:engine` checks the exact items found in both samples, the skipped
repeating items, and that numbers are unchanged. A new `.ics` test checks CRLF line ends,
line folding at 75 bytes, escaping of `,` `;` `\`, and no patient name. A headless Chrome
run downloads the file. Saurab imports it once into a test calendar on a Mac and a phone.

## Later: AI reminders as a paid plan (documented only, not for this entry)

After the rules version, the next step is an AI pass that finds dates and drafts the event
text. It sits behind a subscription: the user pays through a payment link; on success, the
app sends the letter through the AI prompt and shows the result in the same review list
(Q23). This is after the hackathon entry, because the entry rules out accounts and
separately billed services are not cleared (Q16).

Questions to grill before building it:
- How the app knows a payment is real. A success page alone is not proof, because anyone
  can open its URL. It needs a server check of the payment (webhook or session lookup).
- How a paid user is known without accounts or stored data (hard rule 1).
- The consent line before the letter goes to the AI (as in Q16), and the number check on
  the AI output (`missingNumbers`).
- The AI output only fills the review list. The user still ticks each item (Q23).
- Price per use against the Bedrock cost per call.

## Round 7: how-to-use demo and README images

The idea: show how to use the app on a desktop and on a phone, inside the app and in the
README, and replace the old screenshots.

**Q32: What form?**
**Decided:** a live demo inside the app. The README images come from the same three
steps (Q43).

**Q33: Which steps?**
**Decided:** three. 1: paste a letter or try a sample (UK/US switch and reading level
visible). 2: tap a marked word, then Plain words. 3: Dates to remember, then Add to
calendar.

**Q34: How are the images made?**
**Decided:** a committed script with a fixed date, so each run gives the same images.
Run it again when the UI changes.

**Q35: Images in the repo or in a GitHub issue?**
**Decided:** in the repo, compressed. An issue upload does not make the clone smaller
(git history keeps the old images; history is not rewritten), does not change the code
size (GitHub's language stats skip images, and Amplify does not deploy `docs/`), cannot
be automated, and is not versioned with the code.

**Q36: Design method?**
**Decided:** the `claude-design` skill with the colours in `app/globals.css`, as for the
cover.

**Q38: Where is the demo?**
**Decided:** on the empty page, under the text box. It goes away when a letter is pasted.
A "Try it yourself" button loads the sample.

**Q39: What does it show?**
**Decided:** one scripted state machine drives a desktop frame and a phone frame. Side by
side on wide screens. On a phone, only the phone frame shows.

**Q40: Real parts or drawn mockups?**
**Decided:** the real highlighter and dates list, fed by the real engine with the sample
letter, shown smaller. The download and text fields are off inside the demo. It cannot
drift from the app, and each number in it is a real engine result.

**Q41: How does it play?**
**Decided:** it moves through the steps by itself, about 4 seconds each, with Pause, Back,
Next and a step label, all usable by keyboard. With `prefers-reduced-motion` it does not
play by itself. It stops for good when the user clicks inside it.

**Q42: README images?**
**Decided:** `scripts/screenshots.mjs` opens the app at `?demo=1`, `2` and `3` with a
fixed date, at 1280 and 390 pixels wide. It puts the desktop and phone shots side by side
and saves `docs/showcase/step-1.png` to `step-3.png`. The README gets a "How to use"
section with them.

**Q43: Old screenshots?**
**Decided:** drop the 4 files in `docs/screenshots/` when the new images exist. Point the
`PROJECT_LISTING.md` gallery at the new ones. The cover stays.

**Q44: Time box?**
**Decided:** the demo is done and tested by about 22 Dec. If not, ship the README images
without the demo, and keep the demo for the finalist week. The video can open with it.

## Open items (not decided, blocking nothing)

- Organiser answer on separately-billed services (Bedrock route stays flag-off).
- Agent Toolkit proof screenshot (Saurab, one install).
- Category tag selection (Saurab, one click).

## Explicitly out of scope

Accounts, patient data storage, WhatsApp delivery, clinician flows, other languages,
real patient data in fixtures. Ever, for this entry.
