/**
 * Dates to remember. Finds the one-off things in the letter that the family
 * must do later (a review, a blood test, a clinic visit, the last day of a
 * course of tablets) and plans a calendar reminder for each one.
 *
 * Rules only, no AI. What it skips, and why:
 * - Repeating things (daily, monthly, QDS, BID): a reminder for each one is noise.
 * - Things tied to another event ("NPO after midnight before the echo"):
 *   the letter gives no date for them.
 * - "Only if" lines ("call the GP if ..."): they get no event of their own. They
 *   go in the body of the nearest contact event, so the reason is not lost.
 *
 * The event never says what to do medically. It says who to contact, why (the
 * letter's own words), and what to ask.
 */

import { translate } from "./jargon.ts";
import { type Locale, LOCALES } from "./locale.ts";

export type ItemKind = "followup" | "test" | "clinic" | "review" | "course";
type Unit = "day" | "week" | "month";

export interface DateItem {
  id: string;
  kind: ItemKind;
  /** The letter's words, unchanged except that patient names are taken out. */
  quote: string;
  amount: number;
  unit: Unit;
  /** The test, clinic, review or medicine name, when the letter gives one. */
  name?: string;
}

export interface FoundDates {
  items: DateItem[];
  /** Clauses left out because they repeat. Kept for tests and for honesty. */
  skipped: string[];
  /** "Call if ..." lines from the letter. */
  callIf: string[];
}

export interface PlannedEvent {
  id: string;
  kind: ItemKind;
  /** The letter's words for this item. */
  quote: string;
  /** The date the letter points to (YYYY-MM-DD). */
  due: string;
  /** The day of the reminder (YYYY-MM-DD). */
  date: string;
  title: string;
  description: string;
}

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
};
const N = `(\\d{1,3}|${Object.keys(NUMBER_WORDS).join("|")})`;
const toNumber = (s: string) => NUMBER_WORDS[s.toLowerCase()] ?? Number(s);

const TIMING = new RegExp(`\\b(?:in|after|within)\\s+${N}\\s+(day|week|month)s?\\b`, "i");
const COURSE = new RegExp(
  `\\bfor\\s+(?:a\\s+|an\\s+)?(?:further\\s+|another\\s+|total\\s+of\\s+)?${N}\\s+(day|week)s?\\b`,
  "i"
);
const DOSE = /([A-Za-z][A-Za-z-]*)\s+\d+(?:\.\d+)?\s?(?:mg|mcg|micrograms?|g|ml)\b/i;
const REPEATS =
  /\b(daily|weekly|monthly|fortnightly|yearly|annually|nightly|every|each\s+(?:day|week|month)|twice|q\d+h|qds|qid|tds|tid|bd|bid|od|qd|qhs|prn|mane|nocte)\b/i;
// Any condition makes a line "only if": "call the GP if ...", "follow up in 2
// weeks if symptoms persist". It goes in an event body, never its own event.
const CALL_IF = /\b(if|unless)\b/i;

const TEST = /\b(bmp|cmp|cbc|fbc|u&es?|lfts?|inr|hba1c|bloods|blood\s+tests?|phlebotomy|labs)\b/i;
const DOCTOR = /\b(gp|pcp|primary\s+care|family\s+(?:doctor|physician))\b/i;
const SPECIALTY =
  /\b(cardiology|heart\s+failure|neurology|stroke|respiratory|pulmonology|renal|nephrology|diabetes|endocrinology|gastroenterology|hepatology|orthopaedics?|orthopedics?|fracture|urology|oncology|haematology|hematology|dermatology|rheumatology|surgical|surgery|memory|falls)\b/i;
const CLINIC = /\b(clinic|outpatients?|opd)\b/i;
const REVIEW = /\b(review|follow[\s-]?up|appointment|recheck|reassess|see)\b/i;

// Patient names after a title (Mr. X). The page asks the user to remove names
// first. This is a second guard for the event text, which leaves the page.
const PATIENT_NAME = /\b(?:Mr|Mrs|Ms|Miss|Mx)\.?\s+[A-Z][\w'-]*(?:\s+[A-Z][\w'-]*)?/g;
const stripNames = (s: string) => s.replace(PATIENT_NAME, "the patient");

// Split into clauses. A full stop inside "2.5mg" or after "Mr" does not split.
const CLAUSE = /(?<!\b(?:Mr|Mrs|Ms|Miss|Mx|Dr|St|vs|No)\.)(?<=[.!?])\s+|[;\n]+|,\s+/;

export function findDateItems(letter: string): FoundDates {
  const items: DateItem[] = [];
  const skipped: string[] = [];
  const callIf: string[] = [];
  const clauses = letter
    .split(CLAUSE)
    .map((c) => stripNames(c.trim().replace(/\.+$/, "")))
    .filter(Boolean);

  for (const clause of clauses) {
    const id = () => `${items.length}`;
    const course = clause.match(COURSE);
    const dose = clause.match(DOSE);
    if (course && dose) {
      items.push({ id: id(), kind: "course", quote: clause, amount: toNumber(course[1]),
        unit: course[2].toLowerCase() as Unit, name: dose[1] });
      continue;
    }
    if (CALL_IF.test(clause)) {
      callIf.push(clause);
      continue;
    }
    const t = clause.match(TIMING);
    if (t) {
      const base = { quote: clause, amount: toNumber(t[1]), unit: t[2].toLowerCase() as Unit };
      const test = clause.match(TEST);
      const spec = clause.match(SPECIALTY);
      const review = clause.match(/([\w-]+\s+)?review\b/i);
      if (test) {
        const n = test[1];
        const named = /^[a-z&]{2,6}$/i.test(n) && !/^(labs|bloods)$/i.test(n);
        items.push({ id: id(), kind: "test", ...base, name: named ? n.toUpperCase() : undefined });
      } else if (DOCTOR.test(clause)) {
        items.push({ id: id(), kind: "followup", ...base });
      } else if (spec || CLINIC.test(clause)) {
        items.push({ id: id(), kind: "clinic", ...base, name: spec?.[1].toLowerCase() });
      } else if (REVIEW.test(clause)) {
        items.push({ id: id(), kind: "review", ...base, name: review?.[0].toLowerCase() });
      }
      // A time with no action word ("settled in 2 days") is not a task.
      continue;
    }
    if (REPEATS.test(clause)) skipped.push(clause);
  }
  return { items, skipped, callIf };
}

// ---- Dates. All dates are YYYY-MM-DD strings, counted in UTC so that no time
// zone can move a day.

const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (d: Date) => d.toISOString().slice(0, 10);
export function addDays(iso: string, n: number): string {
  const d = toDate(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return toIso(d);
}
function addUnit(iso: string, amount: number, unit: Unit): string {
  if (unit === "day") return addDays(iso, amount);
  if (unit === "week") return addDays(iso, amount * 7);
  const d = toDate(iso);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + amount);
  // Keep the day inside the month: 1 month after 31 Jan is 28 Feb, not 3 Mar.
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return toIso(d);
}
const daysBetween = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / 86400000);

const DATE_LOCALE: Record<Locale, string> = { uk: "en-GB", us: "en-US" };
/** UK "Tue 29 Dec", US "Tue, Dec 29". */
export function formatDay(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(DATE_LOCALE[locale], {
    weekday: "short", day: "numeric", month: "short", timeZone: "UTC",
  }).format(toDate(iso));
}

/**
 * The day to check that the visit or test is booked: 7 days before the due
 * date, or 2 days before when it is less than 2 weeks away. A Saturday or
 * Sunday moves to the Friday before, because offices are closed. Never before
 * the day the patient left hospital.
 */
export function reminderDay(left: string, due: string): string {
  let day = addDays(due, daysBetween(left, due) >= 14 ? -7 : -2);
  const wd = toDate(day).getUTCDay();
  if (wd === 6) day = addDays(day, -1);
  if (wd === 0) day = addDays(day, -2);
  return day < left ? left : day;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function makeIso(y: number, m: number, d: number): string | null {
  if (y < 100) y += 2000;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d
    ? toIso(date)
    : null;
}
const monthOf = (s: string) => MONTHS.indexOf(s.slice(0, 3).toLowerCase()) + 1;

/**
 * The discharge date, if the letter states one. Numeric dates follow the
 * country: 03/04/2026 is 3 April in the UK and March 4 in the US.
 * Returns null when there is no clear date. The page then uses today.
 */
export function findDischargeDate(letter: string, locale: Locale): string | null {
  const label = /(?:date\s+of\s+discharge|discharge\s+date|date\s+discharged|discharged(?:\s+on)?)\s*:?\s*([^\n;]{0,40})/gi;
  for (const m of letter.matchAll(label)) {
    const s = m[1].trim();
    let r: RegExpMatchArray | null;
    let iso: string | null = null;
    if ((r = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})\b/))) iso = makeIso(+r[1], +r[2], +r[3]);
    else if ((r = s.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{2}|\d{4})\b/)))
      iso = locale === "us" ? makeIso(+r[3], +r[1], +r[2]) : makeIso(+r[3], +r[2], +r[1]);
    else if ((r = s.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,})\.?,?\s+(\d{4})\b/)) && monthOf(r[2]))
      iso = makeIso(+r[3], monthOf(r[2]), +r[1]);
    else if ((r = s.match(/^([A-Za-z]{3,})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/)) && monthOf(r[1]))
      iso = makeIso(+r[3], monthOf(r[1]), +r[2]);
    if (iso) return iso;
  }
  return null;
}

// ---- Event text

function what(item: DateItem, locale: Locale): string {
  const l = LOCALES[locale];
  switch (item.kind) {
    case "followup": return `${l.doctor} visit`;
    case "test": return item.name ? `blood test (${item.name})` : "blood test";
    case "clinic": return item.name ? `${item.name} clinic` : "hospital clinic";
    case "review": return item.name ?? "follow-up review";
    case "course": return item.name ?? "the tablets";
  }
}

function contact(item: DateItem, locale: Locale): string {
  const l = LOCALES[locale];
  switch (item.kind) {
    case "followup": return `your ${l.doctorPlace}`;
    case "test": return `your ${l.doctorPlace}, to ask where and when to have the test`;
    case "clinic": return item.name ? `the ${item.name} clinic at the hospital` : "the hospital clinic named in the letter";
    case "review": return `the hospital team on the letter, or your ${l.doctorPlace} if you are not sure`;
    case "course": return "your pharmacist";
  }
}

function asks(item: DateItem, locale: Locale): string[] {
  const l = LOCALES[locale];
  switch (item.kind) {
    case "followup": return [
      "Is the appointment booked? If not, can we book it now?",
      "Did you get the letter from the hospital?",
      "Which medicines changed, and does any of them stop?",
    ];
    case "test": return [
      "Where and when do I have the test? Do I need a form or an appointment?",
      "Who tells me the result, and when?",
    ];
    case "clinic": return [
      "Has the clinic sent a date? If not, who do I call to check?",
      "Do I need to bring anything?",
    ];
    case "review": return [
      "Is a date booked for the review? Who does it, and where?",
      `If no one has called, who do I call: the ward or the ${l.doctor}?`,
    ];
    case "course": return [
      "Is this the last day? Check the pharmacy label.",
      "Does anything change after the last dose?",
    ];
  }
}

const unitWords = (n: number, u: Unit) => `${n} ${u}${n === 1 ? "" : "s"}`;

/**
 * Turns found items into calendar events, sorted by due date.
 * `left` is the day the patient left hospital (YYYY-MM-DD).
 */
export function planEvents(found: FoundDates, left: string, locale: Locale): PlannedEvent[] {
  const planned = found.items
    .map((item) => {
      // The last day of an N-day course that starts on the day the patient
      // leaves is day N, so N - 1 days later. If it started in hospital, the
      // last day is earlier. So this date is the latest it can be.
      const due =
        item.kind === "course"
          ? addDays(addUnit(left, item.amount, item.unit), -1)
          : addUnit(left, item.amount, item.unit);
      return { item, due, date: item.kind === "course" ? due : reminderDay(left, due) };
    })
    .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));

  // "Call if" lines go to the nearest contact event: a GP or test event first,
  // then any event that is not the end of a course.
  const home =
    planned.find((p) => p.item.kind === "followup" || p.item.kind === "test") ??
    planned.find((p) => p.item.kind !== "course");

  return planned.map((p) => {
    const { item, due } = p;
    const plain = translate(item.quote, locale).text;
    const lines = [
      `Who to contact: ${contact(item, locale)}.`,
      `Why: The letter says: "${item.quote}".`,
      ...(plain !== item.quote ? [`In plain words: "${plain}".`] : []),
    ];
    if (item.kind === "course") {
      lines.push(
        `Last day: on or before ${formatDay(due, locale)}. That is the last day if the tablets started on the day you left hospital (${formatDay(left, locale)}).`,
        "The letter does not say which day the tablets started. If they started in hospital, the last day is earlier. Check the pharmacy label or ask the pharmacist."
      );
    } else {
      lines.push(
        `Due: about ${formatDay(due, locale)}. That is ${unitWords(item.amount, item.unit)} after you left hospital on ${formatDay(left, locale)}.`
      );
    }
    lines.push("What to ask:", ...asks(item, locale).map((q) => `* ${q}`));
    lines.push("Have ready: the hospital letter, your list of medicines, and the phone number from the letter.");
    if (p === home) {
      for (const c of found.callIf) {
        const cp = translate(c, locale).text;
        lines.push(`The letter also says to call if: "${c}".`);
        if (cp !== c) lines.push(`In plain words: "${cp}".`);
      }
    }
    lines.push("Made by Discharge Companion. Not medical advice.");

    const title =
      item.kind === "course"
        ? `${what(item, locale)}: last day on or before ${formatDay(due, locale)}`
        : `Check: ${what(item, locale)} due about ${formatDay(due, locale)}`;
    return { id: item.id, kind: item.kind, quote: item.quote, due, date: p.date, title, description: lines.join("\n") };
  });
}
