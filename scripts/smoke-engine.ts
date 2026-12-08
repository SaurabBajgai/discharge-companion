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
    ...buildChecklist(SAMPLES[l], l), ...buildQuestions(l, r.hits)].join("\n");
  assert.doesNotMatch(shown, /[\u2013\u2014]/, `dash in ${l} output`);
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
