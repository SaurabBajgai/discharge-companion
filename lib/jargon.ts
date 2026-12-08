/**
 * Jargon translation table — rule-based first pass.
 * Translates common UK-clinical terms into plain English the way a
 * friendly nurse would say them. The LLM pass (Bedrock) does full-sentence
 * rewriting; this table works offline, instantly, and is auditable.
 */

export interface JargonEntry {
  term: string; // lowercase, word-bounded match
  plain: string; // replacement text
  note?: string; // optional one-line meaning shown in the side panel
}

export interface Hit {
  entry: JargonEntry;
  count: number;
}

export const JARGON: JargonEntry[] = [
  // medication names people recognise by brand anyway (no dosing advice)
  { term: "paracetamol", plain: "paracetamol", note: "Painkiller and fever reducer." },
  { term: "ibuprofen", plain: "ibuprofen", note: "Reduces swelling as well as pain." },
  { term: "metformin", plain: "metformin", note: "Lowers blood sugar." },
  { term: "warfarin", plain: "warfarin (a blood thinner)", note: "Makes clots less likely. Regular blood tests." },
  { term: "heparin", plain: "heparin", note: "Given by injection, usually short-term." },
  { term: "furosemide", plain: "furosemide (a water tablet)", note: "Helps the body pass fluid. Common in heart or kidney problems." },
  { term: "statin", plain: "statin (a cholesterol tablet)", note: "Lowers cholesterol." },
  { term: "diuretic", plain: "water tablet", note: "Makes you pass more urine." },
  { term: "anticoagulant", plain: "blood thinner", note: "Makes clots less likely." },
  { term: "corticosteroid", plain: "steroid", note: "Reduces inflammation." },
  { term: "bronchodilator", plain: "reliever inhaler medicine", note: "Opens the airways." },
  { term: "antihypertensive", plain: "blood pressure tablet", note: "Lowers blood pressure." },

  // clinical shorthand
  { term: "prn", plain: "when needed", note: "Take only if you need it." },
  { term: "qds", plain: "four times a day", note: "At roughly even gaps while awake." },
  { term: "tds", plain: "three times a day", note: "At roughly even gaps while awake." },
  { term: "bd", plain: "twice a day", note: "Morning and evening." },
  { term: "od", plain: "once a day", note: "At about the same time each day." },
  { term: "mane", plain: "in the morning", note: "" },
  { term: "nocte", plain: "at night", note: "" },
  { term: "as tolerated", plain: "as much as feels okay", note: "" },

  // signs & conditions
  { term: "hypertension", plain: "high blood pressure", note: "" },
  { term: "hypotension", plain: "low blood pressure", note: "" },
  { term: "oedema", plain: "swelling", note: "Extra fluid under the skin." },
  { term: "edema", plain: "swelling", note: "Extra fluid under the skin." },
  { term: "dyspnoea", plain: "breathlessness", note: "" },
  { term: "dyspnea", plain: "breathlessness", note: "" },
  { term: "tachycardia", plain: "a fast heart rate", note: "" },
  { term: "bradycardia", plain: "a slow heart rate", note: "" },
  { term: "arrhythmia", plain: "an uneven heartbeat", note: "" },
  { term: "ischaemia", plain: "reduced blood supply", note: "" },
  { term: "ischemia", plain: "reduced blood supply", note: "" },
  { term: "infarction", plain: "tissue damage from blocked blood flow", note: "" },
  { term: "anaphylaxis", plain: "a severe allergic reaction", note: "Emergency: call 999." },
  { term: "hyperglycaemia", plain: "high blood sugar", note: "" },
  { term: "hypoglycaemia", plain: "low blood sugar", note: "" },
  { term: "nephropathy", plain: "kidney damage", note: "" },
  { term: "nephrology", plain: "the kidney clinic", note: "" },

  // procedures & words around them
  { term: "bilateral", plain: "both sides", note: "" },
  { term: "unilateral", plain: "one side", note: "" },
  { term: "gastroscopy", plain: "camera test of the stomach", note: "A thin tube with a camera through the mouth." },
  { term: "colonoscopy", plain: "camera test of the bowel", note: "" },
  { term: "endoscopy", plain: "camera test inside the body", note: "" },
  { term: "biopsy", plain: "a small tissue sample", note: "Sent to the lab for testing." },
  { term: "creatinine", plain: "a kidney blood test result", note: "" },
  { term: "glycated haemoglobin", plain: "average blood sugar (HbA1c)", note: "" },
  { term: "electrolytes", plain: "salts in the blood", note: "" },
  { term: "debridement", plain: "cleaning out dead or infected tissue", note: "" },
  { term: "conservative management", plain: "treatment without surgery", note: "" },
  { term: "rehabilitation", plain: "rehab — regaining strength and independence", note: "" },
  { term: "physiotherapy", plain: "physio (movement retraining)", note: "" },
  { term: "prognosis", plain: "the outlook", note: "" },
  { term: "palliative", plain: "comfort-focused care", note: "" },
  { term: "reviewed", plain: "checked", note: "" },
  { term: "discharge on", plain: "sent home with", note: "" },
  { term: "discharged on", plain: "sent home with", note: "" },
  { term: "mobilising independently", plain: "walking on their own", note: "" },
  { term: "mobilising with assistance", plain: "walking with help", note: "" },
  { term: "encourage oral fluids", plain: "keep drinking fluids", note: "" },
  { term: "stepped down", plain: "switched to", note: "" },
  { term: "in the first instance", plain: "first", note: "" },
  { term: "as per discharge summary", plain: "as listed in this letter", note: "" },
  { term: "further management", plain: "what happens next", note: "" },
  { term: "management", plain: "treatment", note: "" },
  { term: "escalate", plain: "contact the team if", note: "" },
  { term: "apyrexic", plain: "temperature back to normal, no fever", note: "" },
  { term: "haemodynamically", plain: "vitals steady", note: "" },
  { term: "phlebotomy", plain: "blood tests", note: "" },
  { term: "anticoagulation", plain: "blood thinning treatment", note: "" },
  { term: "CKD3", plain: "stage 3 chronic kidney disease", note: "Kidneys working at a reduced level; stable." },
  { term: "INR", plain: "the warfarin blood test", note: "Measured regularly to set the dose." },
  { term: "red flags", plain: "warning signs", note: "" },
  { term: "nil by mouth", plain: "nothing to eat or drink", note: "" },
  { term: "intravenous", plain: "through a drip", note: "" },
  { term: "subcutaneous", plain: "under-the-skin injection", note: "" },
  { term: "nebuliser", plain: "a mist mask for breathing", note: "" },
  { term: "oxygen saturations", plain: "oxygen levels", note: "" },
  { term: "dementia", plain: "dementia", note: "Memory and thinking difficulties that get worse over time." },
  { term: "sepsis", plain: "blood poisoning", note: "Emergency: call 999." },
  { term: "delirium", plain: "delirium (sudden confusion, usually treatable)", note: "Different from dementia: it comes on fast." },
  { term: "falling", plain: "falling", note: "" },
];

/**
 * The full rule-based pass: jargon substitution, then mechanical simplification.
 *
 * Substitution alone can RAISE the Flesch-Kincaid grade, because plain words are
 * usually longer (three words where one clumped coinage stood) and the sentence
 * carrying them gets longer. Breaking long sentences at semicolons fixes that
 * honestly: it is the one mechanical simplification that preserves meaning
 * exactly. Still deterministic, still auditable.
 */
export function translate(text: string): { text: string; hits: Hit[] } {
  const hits: Hit[] = [];
  const counts = new Map<string, Hit>();
  let out = text;
  for (const entry of JARGON) {
    const re = new RegExp(
      `\\b${entry.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
      "gi"
    );
    const matches = out.match(re);
    if (matches) {
      out = out.replace(re, entry.plain);
      const existing = counts.get(entry.term);
      if (existing) existing.count += matches.length;
      else {
        const h = { entry, count: matches.length };
        counts.set(entry.term, h);
        hits.push(h);
      }
    }
  }
  // Simplification stage: semicolons hide two sentences inside one. Split them,
  // and give the new sentence its capital back so the meter sees it.
  out = out.replace(/;\s+/g, ". ").replace(/([.!?])\s+([a-z])/g, (m, p, c) => p + " " + c.toUpperCase());
  // One Latin leftover that reads badly in plain English.
  out = out.replace(/\bvs\.?\s/gi, "or ");
  // Double spaces left by the splits.
  out = out.replace(/ {2,}/g, " ").replace(/\.(\S)/g, ". $1");
  return { text: out, hits: hits.sort((a, b) => b.count - a.count) };
}

/** Sentence shells a family carer needs, independent of the letter's content. */
export function baseQuestions(): string[] {
  return [
    "Is there anything in this letter we should read twice?",
    "Who do we call if things get worse — GP, ward, or 999?",
    "Are the tablets a change from what they were taking before?",
    "Is any tablet stopping, and when?",
    "When is the next appointment, and where?",
    "What should we watch out for in the next 48 hours?",
  ];
}
