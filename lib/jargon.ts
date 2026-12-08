/**
 * Jargon table and the plain-word pass. Rules only, no AI.
 *
 * Each entry changes one clinical word into the word a friendly nurse would
 * say. The table is open to read, so a person can check every change. An
 * entry with no locale applies to UK and US letters. An entry with a locale
 * applies to that one only. Notes can use the tokens {emergency} and {doctor}.
 */

import { type Locale, fill } from "./locale.ts";

export interface JargonEntry {
  term: string; // match is whole-word and ignores case
  plain: string; // the word that replaces the term
  note?: string; // one short line, shown when the user taps the term
  locale?: Locale;
}

export interface Hit {
  entry: JargonEntry;
  count: number;
}

/** One piece of the letter. A piece with an entry is a jargon term. */
export interface Segment {
  original: string;
  plain: string;
  entry?: JargonEntry;
}

export const JARGON: JargonEntry[] = [
  // Medicines. The name stays. The type of medicine goes in brackets.
  { term: "paracetamol", plain: "paracetamol", note: "A painkiller that also brings down a fever.", locale: "uk" },
  { term: "acetaminophen", plain: "acetaminophen (Tylenol)", note: "A painkiller that also brings down a fever.", locale: "us" },
  { term: "ibuprofen", plain: "ibuprofen", note: "A painkiller that also brings down swelling." },
  { term: "metformin", plain: "metformin", note: "Brings down blood sugar." },
  { term: "warfarin", plain: "warfarin (a blood thinner)", note: "Makes blood clots less likely. It needs regular blood tests." },
  { term: "heparin", plain: "heparin", note: "A blood thinner given by injection, usually for a short time." },
  { term: "furosemide", plain: "furosemide (a water tablet)", note: "Helps the body get rid of extra fluid.", locale: "uk" },
  { term: "furosemide", plain: "furosemide (a water pill)", note: "Helps the body get rid of extra fluid.", locale: "us" },
  { term: "lasix", plain: "Lasix (a water pill)", note: "Helps the body get rid of extra fluid.", locale: "us" },
  { term: "statin", plain: "statin (a cholesterol tablet)", note: "Brings down cholesterol.", locale: "uk" },
  { term: "statin", plain: "statin (a cholesterol pill)", note: "Brings down cholesterol.", locale: "us" },
  { term: "diuretic", plain: "water tablet", note: "Makes you pass more urine.", locale: "uk" },
  { term: "diuretic", plain: "water pill", note: "Makes you pass more urine.", locale: "us" },
  { term: "anticoagulant", plain: "blood thinner", note: "Makes blood clots less likely." },
  { term: "anticoagulation", plain: "blood thinning treatment", note: "" },
  { term: "corticosteroid", plain: "steroid", note: "Brings down swelling inside the body." },
  { term: "bronchodilator", plain: "reliever inhaler medicine", note: "Opens the airways." },
  { term: "antihypertensive", plain: "blood pressure medicine", note: "Brings down blood pressure." },
  { term: "tto", plain: "medicines to take home", note: "", locale: "uk" },
  { term: "ttos", plain: "medicines to take home", note: "", locale: "uk" },

  // How often to take a medicine
  { term: "prn", plain: "when needed", note: "Take it only if you need it." },
  { term: "od", plain: "once a day", note: "At about the same time each day.", locale: "uk" },
  { term: "qd", plain: "once a day", note: "At about the same time each day.", locale: "us" },
  { term: "bd", plain: "twice a day", note: "Morning and evening." },
  { term: "bid", plain: "twice a day", note: "Morning and evening." },
  { term: "tds", plain: "three times a day", note: "With about the same time between each dose." },
  { term: "tid", plain: "three times a day", note: "With about the same time between each dose." },
  { term: "qds", plain: "four times a day", note: "With about the same time between each dose." },
  { term: "qid", plain: "four times a day", note: "With about the same time between each dose." },
  { term: "q4h", plain: "every 4 hours", note: "" },
  { term: "q6h", plain: "every 6 hours", note: "" },
  { term: "q8h", plain: "every 8 hours", note: "" },
  { term: "q12h", plain: "every 12 hours", note: "" },
  { term: "qhs", plain: "at bedtime", note: "" },
  { term: "mane", plain: "in the morning", note: "" },
  { term: "nocte", plain: "at night", note: "" },
  { term: "po", plain: "by mouth", note: "Swallowed, as a tablet or a drink." },
  { term: "npo", plain: "not to eat or drink", note: "Usually before a test or an operation." },
  { term: "nil by mouth", plain: "not to eat or drink", note: "Usually before a test or an operation." },
  { term: "as tolerated", plain: "as much as feels okay", note: "" },

  // Health problems
  { term: "hypertension", plain: "high blood pressure", note: "" },
  { term: "hypotension", plain: "low blood pressure", note: "" },
  { term: "oedema", plain: "swelling", note: "Extra fluid under the skin." },
  { term: "edema", plain: "swelling", note: "Extra fluid under the skin." },
  { term: "dyspnoea", plain: "breathlessness", note: "" },
  { term: "dyspnea", plain: "breathlessness", note: "" },
  { term: "tachycardia", plain: "a fast heart rate", note: "" },
  { term: "bradycardia", plain: "a slow heart rate", note: "" },
  { term: "arrhythmia", plain: "an uneven heartbeat", note: "" },
  { term: "atrial fibrillation", plain: "an uneven heartbeat (AFib)", note: "The top of the heart beats out of rhythm." },
  { term: "afib", plain: "an uneven heartbeat (AFib)", note: "The top of the heart beats out of rhythm." },
  { term: "ischaemia", plain: "low blood supply", note: "" },
  { term: "ischemia", plain: "low blood supply", note: "" },
  { term: "infarction", plain: "damage from a blocked blood flow", note: "" },
  { term: "anaphylaxis", plain: "a very bad allergic reaction", note: "This is an emergency. Call {emergency}." },
  { term: "hyperglycaemia", plain: "high blood sugar", note: "" },
  { term: "hyperglycemia", plain: "high blood sugar", note: "" },
  { term: "hypoglycaemia", plain: "low blood sugar", note: "" },
  { term: "hypoglycemia", plain: "low blood sugar", note: "" },
  { term: "anaemia", plain: "a low blood count", note: "Fewer red blood cells than normal." },
  { term: "anemia", plain: "a low blood count", note: "Fewer red blood cells than normal." },
  { term: "nephropathy", plain: "kidney damage", note: "" },
  { term: "nephrology", plain: "the kidney clinic", note: "" },
  { term: "ckd3", plain: "stage 3 long-term kidney disease", note: "The kidneys work less well than normal." },
  { term: "copd", plain: "a long-term lung disease (COPD)", note: "It makes breathing hard." },
  { term: "ccf", plain: "heart failure", note: "The heart pumps less well than normal.", locale: "uk" },
  { term: "chf", plain: "heart failure", note: "The heart pumps less well than normal.", locale: "us" },
  { term: "uti", plain: "a urine infection", note: "" },
  { term: "sepsis", plain: "sepsis (a dangerous reaction to an infection)", note: "This is an emergency. Call {emergency}." },
  { term: "dementia", plain: "dementia", note: "Problems with memory and thinking that get worse over time." },
  { term: "delirium", plain: "delirium (sudden confusion, usually treatable)", note: "Not the same as dementia. It starts fast." },
  { term: "red flags", plain: "warning signs", note: "" },
  { term: "apyrexic", plain: "with no fever", note: "" },
  { term: "afebrile", plain: "with no fever", note: "" },
  { term: "haemodynamically", plain: "with heart rate and blood pressure", note: "" },
  { term: "hemodynamically", plain: "with heart rate and blood pressure", note: "" },

  // Tests and treatments
  { term: "bilateral", plain: "both sides", note: "" },
  { term: "unilateral", plain: "one side", note: "" },
  { term: "gastroscopy", plain: "camera test of the stomach", note: "A thin tube with a camera goes in through the mouth." },
  { term: "colonoscopy", plain: "camera test of the bowel", note: "" },
  { term: "endoscopy", plain: "camera test inside the body", note: "" },
  { term: "biopsy", plain: "a small tissue sample", note: "It goes to the lab for tests." },
  { term: "creatinine", plain: "a kidney blood test result", note: "" },
  { term: "glycated haemoglobin", plain: "average blood sugar (HbA1c)", note: "" },
  { term: "electrolytes", plain: "salts in the blood", note: "" },
  { term: "fbc", plain: "a blood count", note: "A basic blood test.", locale: "uk" },
  { term: "cbc", plain: "a blood count", note: "A basic blood test.", locale: "us" },
  { term: "u&e", plain: "kidney tests", note: "Blood tests for the kidneys and blood salts.", locale: "uk" },
  { term: "bmp", plain: "kidney tests", note: "Blood tests for the kidneys and blood salts.", locale: "us" },
  { term: "inr", plain: "the warfarin blood test", note: "It tells the team what dose of warfarin to give." },
  { term: "phlebotomy", plain: "blood tests", note: "" },
  { term: "oxygen saturations", plain: "oxygen levels", note: "" },
  { term: "debridement", plain: "cleaning out dead or infected tissue", note: "" },
  { term: "conservative management", plain: "treatment without surgery", note: "" },
  { term: "rehabilitation", plain: "rehab (getting strength back)", note: "" },
  { term: "physiotherapy", plain: "physio (help to move again)", note: "", locale: "uk" },
  { term: "pt/ot", plain: "physical and occupational therapy", note: "Help to move and to do daily tasks again.", locale: "us" },
  { term: "prognosis", plain: "the outlook", note: "" },
  { term: "palliative", plain: "comfort care", note: "" },
  { term: "intravenous", plain: "through a drip", note: "", locale: "uk" },
  { term: "intravenous", plain: "through an IV", note: "", locale: "us" },
  { term: "subcutaneous", plain: "under-the-skin injection", note: "" },
  { term: "nebuliser", plain: "a mist mask for breathing", note: "" },
  { term: "nebulizer", plain: "a mist mask for breathing", note: "" },

  // Words about the hospital stay
  { term: "a&e", plain: "the emergency department (A&E)", note: "", locale: "uk" },
  { term: "er", plain: "the emergency room", note: "", locale: "us" },
  { term: "pcp", plain: "primary care doctor", note: "Your regular doctor outside the hospital.", locale: "us" },
  { term: "hospitalist", plain: "the hospital doctor", note: "", locale: "us" },
  { term: "snf", plain: "a skilled nursing facility", note: "A short stay in a nursing home to recover.", locale: "us" },
  { term: "outpatient", plain: "outpatient", note: "A clinic visit. You go home the same day." },
  { term: "reviewed", plain: "checked", note: "" },
  { term: "discharge on", plain: "sent home with", note: "" },
  { term: "discharged on", plain: "sent home with", note: "" },
  { term: "mobilising independently", plain: "walking on their own", note: "" },
  { term: "mobilizing independently", plain: "walking on their own", note: "" },
  { term: "mobilising with assistance", plain: "walking with help", note: "" },
  { term: "mobilizing with assistance", plain: "walking with help", note: "" },
  { term: "with the assistance of", plain: "with help from", note: "" },
  { term: "mobilising", plain: "walking", note: "" },
  { term: "mobilizing", plain: "walking", note: "" },
  { term: "ambulating", plain: "walking", note: "" },
  { term: "encourage oral fluids", plain: "keep drinking fluids", note: "" },
  { term: "stepped down", plain: "switched", note: "" },
  { term: "in the first instance", plain: "first", note: "" },
  { term: "as per discharge summary", plain: "as listed in this letter", note: "" },
  { term: "further management", plain: "what happens next", note: "" },
  { term: "management", plain: "treatment", note: "" },
  { term: "escalate", plain: "get help", note: "Contact the team named in the letter." },
];

function escape(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const cache = new Map<Locale, { re: RegExp; byTerm: Map<string, JargonEntry> }>();

function matcher(locale: Locale) {
  const found = cache.get(locale);
  if (found) return found;
  const byTerm = new Map<string, JargonEntry>();
  for (const e of JARGON) {
    if (e.locale && e.locale !== locale) continue;
    byTerm.set(e.term.toLowerCase(), {
      ...e,
      note: e.note ? fill(e.note, locale) : undefined,
    });
  }
  // Longest term first, so "further management" wins over "management".
  const terms = [...byTerm.keys()].sort((a, b) => b.length - a.length);
  const re = new RegExp(`\\b(?:${terms.map(escape).join("|")})\\b`, "gi");
  const built = { re, byTerm };
  cache.set(locale, built);
  return built;
}

function upperFirst(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Cut the letter into plain text and jargon terms, in one scan. One scan means
 * a replacement word is never changed again by a later rule.
 */
export function segment(text: string, locale: Locale): Segment[] {
  const { re, byTerm } = matcher(locale);
  const out: Segment[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ original: text.slice(last, i), plain: "" });
    out.push({ original: m[0], plain: "", entry: byTerm.get(m[0].toLowerCase()) });
    last = i + m[0].length;
  }
  if (last < text.length) out.push({ original: text.slice(last), plain: "" });

  // Make the plain version. A semicolon often hides two sentences in one, so
  // it becomes a full stop. A new sentence gets a capital letter. Nothing else
  // in the text changes: numbers, doses and dates stay exactly as written.
  let soFar = "";
  let capNext = false;
  for (const s of out) {
    if (s.entry) {
      let p = s.entry.plain;
      const startOfSentence = soFar === "" || /(?:[.!?]\s+|\n\s*)$/.test(soFar);
      const writerCapital =
        /^[A-Z]/.test(s.original) && s.original !== s.original.toUpperCase();
      if (capNext || startOfSentence || writerCapital) p = upperFirst(p);
      s.plain = p;
      capNext = false;
    } else {
      let p = s.original.replace(/;\s+(\S?)/g, (_m, c: string) => ". " + c.toUpperCase());
      if (capNext) p = p.replace(/^\s*\S/, (c) => c.toUpperCase());
      capNext = /;\s+$/.test(s.original);
      s.plain = p;
    }
    soFar += s.plain;
  }
  return out;
}

/** The full rule pass: the plain letter and the list of terms it changed. */
export function translate(
  text: string,
  locale: Locale
): { text: string; hits: Hit[]; segments: Segment[] } {
  const segments = segment(text, locale);
  const counts = new Map<string, Hit>();
  for (const s of segments) {
    if (!s.entry) continue;
    const key = s.entry.term.toLowerCase();
    const h = counts.get(key);
    if (h) h.count++;
    else counts.set(key, { entry: s.entry, count: 1 });
  }
  return {
    text: segments.map((s) => s.plain).join(""),
    hits: [...counts.values()].sort((a, b) => b.count - a.count),
    segments,
  };
}

/**
 * Numbers in the letter that the other text does not have. Doses and dates are
 * numbers, so this is the safety check for any rewrite (rules or AI).
 */
export function missingNumbers(letter: string, other: string): string[] {
  const have = new Map<string, number>();
  for (const n of other.match(/\d+(?:\.\d+)?/g) ?? []) have.set(n, (have.get(n) ?? 0) + 1);
  const missing = new Set<string>();
  for (const n of letter.match(/\d+(?:\.\d+)?/g) ?? []) {
    const c = have.get(n) ?? 0;
    if (c > 0) have.set(n, c - 1);
    else missing.add(n);
  }
  return [...missing];
}
