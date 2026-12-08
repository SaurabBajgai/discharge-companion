/**
 * The 48-hour checklist and the questions for the follow-up. Both come from
 * simple rules on the letter text. They never give medical advice. They only
 * tell the family what to check and who to ask.
 */

import type { Hit } from "./jargon.ts";
import { type Locale, LOCALES } from "./locale.ts";

export function buildChecklist(letter: string, locale: Locale): string[] {
  const l = LOCALES[locale];
  const items = [
    "Read the list of medicines. Compare it with the medicines at home.",
    "Find which medicines are new and which ones stopped.",
    `Ask the ${l.doctorPlace} if they got this letter.`,
    "Get any new prescriptions.",
    "Book the follow-up appointment named in the letter.",
    `Save the ward and ${l.doctor} phone numbers in your phone.`,
  ];
  const fu = letter.match(/follow[- ]?up[^.\n]{0,100}?in\s+(\d+)\s+(day|week|month)/i);
  if (fu) {
    items.push(
      `The follow-up is in ${fu[1]} ${fu[2]}${fu[1] === "1" ? "" : "s"}. Book it now.`
    );
  }
  if (/anticoagul|warfarin|heparin|apixaban|rivaroxaban|edoxaban|dabigatran|eliquis|xarelto|[DN]OAC/i.test(letter)) {
    items.push(
      `The letter names a blood thinner. Ask the ${l.doctor} which signs of bleeding to look for.`
    );
  }
  if (/insulin|gliclazide|glipizide|glucose/i.test(letter)) {
    items.push("Ask who checks blood sugar at home, and who to call about insulin doses.");
  }
  return items;
}

export function buildQuestions(locale: Locale, hits: Hit[]): string[] {
  const l = LOCALES[locale];
  const q = [
    "Is there anything in this letter we must read twice?",
    `Who do we call if things get worse: the ${l.doctor}, the ward, or ${l.emergency}?`,
    "Which medicines are different from before the hospital stay?",
    "Does any medicine stop? When?",
    "When and where is the next appointment?",
    "What must we look out for in the next 48 hours?",
  ];
  for (const h of hits.slice(0, 4)) {
    if (h.entry.note) q.push(`Ask about "${h.entry.term}". ${h.entry.note}`);
  }
  return q;
}
