# Demo video kit: script, shots, recording notes

Length: under 3:00. Say the competition name out loud in the video. Put
#AWSAmplifyCompetition at the start of the video description. Judges do not have to
watch past 3 minutes, so show the main idea by 2:30.

All numbers below come from `npm run test:engine`. Run it again before you record. If a
number changed, change the script.

## Shots (screen recording, 1080p, one take per shot)

| # | Time | Screen | Action | Say |
|---|------|--------|--------|-----|
| 1 | 0:00 to 0:20 | The UK sample letter in the box | Scroll slowly | "This is a hospital discharge letter. A doctor writes it for the next doctor. Then the family gets it, late at night. I built Discharge Companion for the AWS Amplify Your Ideas competition to help them read it." |
| 2 | 0:20 to 0:45 | App, letter pasted | Point at the line under the box | "You paste the letter. It stays in your browser. The app says this letter needs a reading age of 20." |
| 3 | 0:45 to 1:15 | The highlighter | Tap TDS, then INR. Show the card at the bottom | "Every hard word is marked. Tap one to see what it means. TDS means three times a day." |
| 4 | 1:15 to 1:35 | Press **Plain words** | Scroll the green words | "Press Plain words, and the letter uses everyday words. Doses and dates never change. A test checks every number." |
| 5 | 1:35 to 1:55 | Press **US**, then load the US sample | Tap PCP and NPO | "US letters use different short forms. One switch changes the words, the emergency number and the doctor." |
| 6 | 1:55 to 2:15 | Checklist and questions | Tick two items | "Then a checklist for the next 48 hours, made from the letter. The follow-up is in one week. Book it now." |
| 7 | 2:15 to 2:35 | GitHub: `lib/jargon.ts`, then the Amplify console | Show the word table, then the live build | "The word list is open, so anyone can check each change. It runs on the Amplify Hosting free tier." |
| 8 | 2:35 to 2:50 | App header | Hold | "The care team decides the care. We make the words readable. Discharge Companion." |

If the AI rewrite is on when you record, add a 15 second shot after shot 4: press
**Rewrite with AI**, show the new reading level, and say "the rules check the AI: if it
loses a number, you see a warning." Make shot 7 shorter to stay under 3:00.

## Recording notes

- Browser zoom 125%. Hide the bookmarks bar. Close other tabs. Use a new private window.
- Open `/?sample=uk` to start with the UK letter loaded.
- Put the microphone close. Use a quiet room. Say the lines. Do not read long text.
- Record each shot on its own. Fix mistakes in the edit.
- QuickTime > New Screen Recording. Edit with iMovie or ffmpeg. Export 1080p. No music
  (the rules do not allow third-party audio).
- Description: start with #AWSAmplifyCompetition, then the links to the repo and the
  article.
