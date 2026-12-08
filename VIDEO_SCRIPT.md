# Demo video kit - script, shots, capture notes

Target: under 3:00. The rules require a verbal mention of the competition in the video,
and #AWSAmplifyCompetition at the start of the video description. Judges need not watch
past three minutes, so the demo must land by 2:30.

## Shot list (screen, 1080p, one take per shot)

| # | Time | Screen | Action | Spoken |
|---|------|--------|--------|--------|
| 1 | 0:00-0:20 | Static: the sample letter (fictional) | Slow scroll through the jargon | "This is a hospital discharge letter. It is written for the next clinician, and it lands with the family at 11pm. I built Discharge Companion for the AWS Amplify Your Ideas competition to fix that." |
| 2 | 0:20-0:50 | App: empty paste box | Paste the sample letter; point at the live meter line: "grade 22.4" | "You paste the letter. Nothing is uploaded. The reading level is already on screen: grade 22.4, university level." |
| 3 | 0:50-1:25 | App: jargon list + rewritten letter | Scroll the translation table (PRN, TDS, anticoagulant...), then to the rewritten block | "A sixty-term table translates the jargon, in the open, so you can check every swap. Same letter, first pass: grade 8.0. Fourteen grade levels lower, measured by the same meter you saw." |
| 4 | 1:25-1:55 | App: checklist + follow-up questions | Tick two checklist items; hover one derived item (follow-up due in 3 weeks) | "The checklist comes out of the letter: follow-up in three weeks, book it now. And the questions most people only think of on the drive home." |
| 5 | 1:55-2:20 | Split: app + GitHub repo | Show `lib/jargon.ts`, the Bedrock route with its flag | "Privacy is the design: the engine runs in the browser, there is no database. The AI full rewrite sits behind a flag until the organisers clear billing, and its prompt is pinned: rephrase only, every dose exactly, never advise." |
| 6 | 2:20-2:40 | Amplify console | Show the live URL + auto-build | "Shipped on Amplify Hosting's free tier from this GitHub repo. Runs for nothing." |
| 7 | 2:40-2:55 | Static: app hero | Hold | "The care team decides the care. We just make the words readable. Discharge Companion." |

## Recording notes

- Browser zoom 125%, hide bookmarks bar, close other tabs, fresh incognito window for
  clean screenshots.
- Mic close and quiet room; speak the bracketed lines, do not read paragraphs.
- Record each shot separately; mistakes die in the edit, not mid-take.
- QuickTime > New Screen Recording; cut with iMovie or ffmpeg; export 1080p, no music
  (third-party audio is banned by the rules).
- Title/description template: line contains #AWSAmplifyCompetition first, then links to
  the repo and the article.
