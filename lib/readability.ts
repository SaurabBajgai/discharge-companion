/**
 * Readability engine — Flesch Reading Ease + Flesch–Kincaid Grade Level.
 * Deterministic, dependency-free. Used to show the reading-level drop
 * from a hospital discharge letter to its plain-English rewrite.
 */

export interface ReadabilityStats {
  words: number;
  sentences: number;
  syllables: number;
  avgWordsPerSentence: number;
  fleschEase: number; // 0-100, higher = easier
  grade: number; // US school grade reading level
  longSentences: number; // sentences with 25+ words
  hardWords: number; // words with 3+ syllables
  band: string; // human label for the grade
}

const VOWELS = "aeiouy";

export function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  let s = 0;
  let prevVowel = false;
  for (let i = 0; i < w.length; i++) {
    const isVowel = VOWELS.includes(w[i]);
    if (isVowel && !prevVowel) s++;
    prevVowel = isVowel;
  }
  if (w.endsWith("e") && !w.endsWith("le") && s > 1) s--;
  return Math.max(1, s);
}

export function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+(?=[A-Z(])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}

export function analyze(text: string): ReadabilityStats {
  const words = text.match(/[A-Za-z][A-Za-z'-]*/g) ?? [];
  const sentences = splitSentences(text);
  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
  const wordCount = words.length;
  const sentenceCount = Math.max(1, sentences.length);

  const avgWordsPerSentence = wordCount / sentenceCount;
  const avgSyllablesPerWord = wordCount ? syllables / wordCount : 0;

  // Flesch Reading Ease
  const fleschEase =
    206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;

  // Flesch–Kincaid Grade Level
  const grade = 0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59;

  const longSentences = sentences.filter(
    (s) => s.split(" ").length >= 25
  ).length;
  const hardWords = words.filter((w) => countSyllables(w) >= 4).length;

  const g = Math.max(0, Math.round(grade * 10) / 10);
  const band =
    fleschEase >= 80
      ? "Very easy (age 10-11)"
      : fleschEase >= 70
        ? "Easy (age 12)"
        : fleschEase >= 60
          ? "Plain English (age 13-14)"
          : fleschEase >= 50
            ? "Fairly hard (GCSE+)"
            : fleschEase >= 30
              ? "Hard (university)"
              : "Very hard (academic paper)";

  return {
    words: wordCount,
    sentences: sentences.length,
    syllables,
    avgWordsPerSentence: Math.round(avgWordsPerSentence * 10) / 10,
    fleschEase: Math.round(Math.max(0, Math.min(100, fleschEase)) * 10) / 10,
    grade: g,
    longSentences,
    hardWords,
    band,
  };
}

/** Words and abbreviations that block a family carer from acting on the letter. */
export const HARD_WORDS = [
  // medication & treatment
  "paracetamol", "ibuprofen", "antibiotic", "metformin", "warfarin", "heparin",
  "furosemide", "statin", "diuretic", "antihypertensive", "anticoagulant",
  "corticosteroid", "bronchodilator", "inhaler", "nebuliser", "nebulizer",
  "analgesia", "analgesic", "prophylaxis", "prophylactic", "thrombosis",
  // clinical shorthand
  "prn", "tds", "bd", "od", "qds", "mane", "nocte",
  // signs & conditions
  "hypertension", "hypotension", "oedema", "edema", "dyspnoea", "dyspnea",
  "tachycardia", "bradycardia", "arrhythmia", "ischaemia", "ischemia",
  "infarction", "anaphylaxis", "hyperglycaemia", "hypoglycaemia",
  "nephropathy", "nephrology",
  // anatomy & procedures
  "bilateral", "unilateral", "gastroscopy", "colonoscopy", "endoscopy",
  "biopsy", "creatinine", "glycated", "electrolyte", "glucometer",
  // the letter's own furniture
  "conservatively", "debridement", "rehabilitation", "physiotherapy",
  "occupational", "prognosis", "palliative", "contraindicated",
];
