/**
 * Engine smoke test. Run: npm run test:engine
 * It checks the rules that keep the plain pass safe, then prints the numbers
 * that the README, article and video use.
 */

import assert from "node:assert/strict";
import { analyze } from "../lib/readability.ts";
import { missingNumbers, translate } from "../lib/jargon.ts";
import { buildChecklist, buildQuestions } from "../lib/checklist.ts";
import { SAMPLES } from "../lib/samples.ts";
import { findDateItems, findDischargeDate, planEvents } from "../lib/dates.ts";
import { buildIcs } from "../lib/ics.ts";
import { DEMO_WORD, type DemoState, SCENES, STEP_COUNT, demoParagraph, isPlaying, sceneFromParam, step } from "../lib/demo.ts";
import type { Locale } from "../lib/locale.ts";

const numbers = (s: string) => s.match(/\d+(?:\.\d+)?/g) ?? [];

// 1. Doses and numbers never change.
assert.equal(
  translate("Take 2.5mg warfarin od; review in 2 weeks. Dose 0.5mg bd.", "uk").text,
  "Take 2.5mg warfarin (a blood thinner) once a day. Review in 2 weeks. Dose 0.5mg twice a day."
);
for (const l of ["uk", "us"] as Locale[]) {
  assert.deepEqual(numbers(translate(SAMPLES[l], l).text), numbers(SAMPLES[l]), `numbers changed in ${l} sample`);
  assert.deepEqual(missingNumbers(SAMPLES[l], translate(SAMPLES[l], l).text), []);
}
// The AI check finds a dose that went missing.
assert.deepEqual(missingNumbers("Take 2.5mg twice a day.", "Take 25mg twice a day."), ["2.5"]);

// 2. A new sentence starts with a capital letter. Words are not replaced twice.
assert.equal(
  translate("Mobilising with assistance. Patient reviewed bd.", "uk").text,
  "Walking with help. Patient checked twice a day."
);
assert.match(translate(SAMPLES.uk, "uk").text, /get help via the GP first\./);
assert.match(translate(SAMPLES.uk, "uk").text, /switched to oral co-amoxiclav/);

// 3. UK and US rules stay apart.
assert.equal(
  translate("Take 1 tablet qd PO. Patient is NPO. Follow up with PCP.", "us").text,
  "Take 1 tablet once a day by mouth. Patient is not to eat or drink. Follow up with primary care doctor."
);
assert.equal(translate("Take 1 tablet od.", "us").text, "Take 1 tablet od.");
assert.match(translate("Sepsis.", "uk").hits[0].entry.note ?? "", /999/);
assert.match(translate("Sepsis.", "us").hits[0].entry.note ?? "", /911/);
assert.ok(buildChecklist(SAMPLES.us, "us").some((i) => i.includes("primary care office")));
assert.ok(buildChecklist(SAMPLES.us, "us").some((i) => i.includes("blood thinner")));
assert.ok(buildQuestions("uk", []).some((q) => q.includes("999")));

// 4. No dashes in text that the user sees.
for (const l of ["uk", "us"] as Locale[]) {
  const r = translate(SAMPLES[l], l);
  const shown = [r.text, ...r.hits.map((h) => `${h.entry.plain} ${h.entry.note ?? ""}`),
    ...buildChecklist(SAMPLES[l], l), ...buildQuestions(l, r.hits),
    ...planEvents(findDateItems(SAMPLES[l]), "2026-12-08", l).flatMap((e) => [e.title, e.description])].join("\n");
  assert.doesNotMatch(shown, /[\u2013\u2014]/, `dash in ${l} output`);
}

// 5. Dates to remember: one-off items only, counted from the discharge date.
const LEFT = "2026-12-08"; // a Tuesday
const brief = (l: Locale) =>
  planEvents(findDateItems(SAMPLES[l]), LEFT, l).map((e) => `${e.kind}|${e.due}|${e.date}|${e.title}`);
assert.deepEqual(brief("uk"), [
  "course|2026-12-12|2026-12-12|co-amoxiclav: last day on or before Sat 12 Dec",
  "review|2026-12-29|2026-12-22|Check: nurse-led review due about Tue 29 Dec",
]);
assert.deepEqual(brief("us"), [
  // 2 days before Tue 15 Dec is a Sunday, so the reminder moves to Friday.
  "followup|2026-12-15|2026-12-11|Check: primary care doctor visit due about Tue, Dec 15",
  "test|2026-12-15|2026-12-11|Check: blood test (BMP) due about Tue, Dec 15",
  "clinic|2027-01-05|2026-12-29|Check: cardiology clinic due about Tue, Jan 5",
]);
{
  const uk = findDateItems(SAMPLES.uk);
  // Repeating items get no event.
  assert.ok(uk.skipped.some((s) => /phlebotomy monthly/.test(s)));
  assert.ok(uk.skipped.some((s) => /glucose monitoring QDS/.test(s)));
  assert.ok(findDateItems(SAMPLES.us).skipped.some((s) => /Daily weights$/.test(s)));
  // "Only if" lines go in the body of the nearest contact event, not in their own event.
  assert.deepEqual(uk.callIf, ["and if the confusion recurs escalate via the GP in the first instance"]);
  const ev = planEvents(uk, LEFT, "uk");
  assert.match(ev[1].description, /The letter also says to call if: "and if the confusion recurs/);
  assert.match(ev[1].description, /In plain words: "and if the confusion recurs get help via the GP first"/);
  assert.doesNotMatch(ev[0].description, /also says to call/);
  // The course end is marked as a guess, and says where to check.
  assert.match(ev[0].description, /does not say which day the tablets started/);
  // Letter words stay unchanged in the body.
  assert.match(ev[1].description, /The letter says: "Follow-up: Nurse-led review in 3 weeks"/);
  const us = planEvents(findDateItems(SAMPLES.us), LEFT, "us");
  assert.match(us[0].description, /also says to call if: "call PCP if weight increases by more than 3 lb in a day or 5 lb in a week"/);
  assert.match(us[0].description, /^Who to contact: your primary care office\./);
  // Tied to another event: no date, so no event.
  assert.ok(!us.some((e) => /echocardiogram/.test(e.description)));
}
// Past tense or no action word: no event. Names are taken out.
assert.deepEqual(findDateItems("Symptoms settled in 2 days.").items, []);
// A follow-up that depends on a condition is an "only if" line, not an event.
{
  const f = findDateItems("Follow up with GP in 2 weeks if symptoms persist.");
  assert.deepEqual(f.items, []);
  assert.deepEqual(f.callIf, ["Follow up with GP in 2 weeks if symptoms persist"]);
}
// Months do not overflow: 1 month after 31 Jan is 28 Feb, not 3 Mar.
assert.equal(planEvents(findDateItems("Cardiology clinic in 1 month."), "2027-01-31", "uk")[0].due, "2027-02-28");
{
  const e = planEvents(findDateItems("Mr. Fakename Testcase to follow up with the GP in 2 weeks."), LEFT, "uk");
  assert.equal(e.length, 1);
  assert.doesNotMatch(e[0].description + e[0].title, /Fakename|Testcase/);
}
// A discharge date in the letter wins. Numeric dates follow the country.
assert.equal(findDischargeDate("Date of discharge: 03/04/2026", "uk"), "2026-04-03");
assert.equal(findDischargeDate("Date of discharge: 03/04/2026", "us"), "2026-03-04");
assert.equal(findDischargeDate("Discharge date: 5 January 2027", "uk"), "2027-01-05");
assert.equal(findDischargeDate(SAMPLES.uk, "uk"), null); // "Discharged on: co-amoxiclav" is not a date

// 6. The calendar file follows RFC 5545.
{
  const ev = planEvents(findDateItems(SAMPLES.us), LEFT, "us");
  const ics = buildIcs(ev, { stamp: "20261208T090000Z", uid: (i) => `test-${i}` });
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n") && ics.endsWith("END:VCALENDAR\r\n"));
  assert.doesNotMatch(ics.replace(/\r\n/g, ""), /[\r\n]/, "bare line break");
  for (const line of ics.split("\r\n")) assert.ok(new TextEncoder().encode(line).length <= 75, `long line: ${line}`);
  assert.equal(ics.match(/BEGIN:VEVENT/g)?.length, 3);
  assert.match(ics, /DTSTART;VALUE=DATE:20261211\r\nDTEND;VALUE=DATE:20261212\r\n/);
  assert.match(ics, /TRIGGER;RELATED=START:PT9H/);
  const unfolded = ics.replace(/\r\n /g, "");
  assert.match(unfolded, /SUMMARY:Check: primary care doctor visit due about Tue\\, Dec 15\r\n/);
  assert.match(unfolded, /DESCRIPTION:Who to contact: your primary care office\.\\n/);
  assert.equal(
    buildIcs([{ ...ev[0], title: "a;b,c\\d", description: "x\ny" }], { stamp: "20261208T090000Z", uid: () => "u" })
      .includes("SUMMARY:a\\;b\\,c\\\\d\r\n"),
    true
  );
  assert.doesNotMatch(ics, /Ms\. Z|Dr\. Q/);
}

// 7. The how-to-use demo.
{
  assert.deepEqual(SCENES.map((s) => s.step), [1, 2, 2, 3]);
  assert.equal(new Set(SCENES.map((s) => s.step)).size, STEP_COUNT);
  // ?demo=N opens the first scene of step N. Bad values are ignored.
  assert.deepEqual(["1", "2", "3", "0", "4", "x", null].map(sceneFromParam), [0, 1, 3, null, null, null, null]);
  // Plays by itself, except with reduced motion or a fixed step. The user's choice wins.
  const s0: DemoState = { index: 0, userPlaying: null };
  assert.equal(isPlaying(s0, false, false), true);
  assert.equal(isPlaying(s0, true, false), false);
  assert.equal(isPlaying(s0, false, true), false);
  assert.equal(isPlaying(step(s0, "play"), true, false), true);
  // Ticks loop. Back and Next stop the play.
  assert.equal(step({ index: 3, userPlaying: null }, "tick").index, 0);
  assert.deepEqual(step(s0, "back"), { index: 3, userPlaying: false });
  assert.deepEqual(step(s0, "next"), { index: 1, userPlaying: false });
  // The word the demo taps is a marked word in that paragraph of the sample.
  for (const l of ["uk", "us"] as Locale[]) {
    assert.ok(translate(demoParagraph(l), l).hits.some((h) => h.entry.term.toLowerCase() === DEMO_WORD[l]), `demo word ${l}`);
  }
  assert.doesNotMatch(SCENES.map((s) => s.caption).join(" "), /[\u2013\u2014]/);
}

for (const l of ["uk", "us"] as Locale[]) {
  const r = translate(SAMPLES[l], l);
  const b = analyze(SAMPLES[l]);
  const a = analyze(r.text);
  console.log(
    `${l}: grade ${b.grade} -> ${a.grade}, ease ${b.fleschEase} -> ${a.fleschEase}, ` +
      `long words ${b.hardWords} -> ${a.hardWords}, long sentences ${b.longSentences} -> ${a.longSentences}, terms ${r.hits.length}`
  );
}
console.log("engine smoke: all checks passed");
