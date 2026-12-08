/**
 * Readability engine: Flesch Reading Ease and Flesch-Kincaid Grade Level.
 * Same input gives the same result. No dependencies. The page uses it to show
 * how hard the letter is to read before and after the plain-word pass.
 */

export interface ReadabilityStats {
  words: number;
  sentences: number;
  syllables: number;
  avgWordsPerSentence: number;
  fleschEase: number; // 0 to 100, higher is easier
  grade: number; // US school grade
  longSentences: number; // sentences with 25 or more words
  hardWords: number; // words with 4 or more syllables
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

  const fleschEase =
    206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;
  const grade = 0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59;

  return {
    words: wordCount,
    sentences: sentences.length,
    syllables,
    avgWordsPerSentence: Math.round(avgWordsPerSentence * 10) / 10,
    fleschEase: Math.round(Math.max(0, Math.min(100, fleschEase)) * 10) / 10,
    grade: Math.max(0, Math.round(grade * 10) / 10),
    longSentences: sentences.filter((s) => s.split(" ").length >= 25).length,
    hardWords: words.filter((w) => countSyllables(w) >= 4).length,
  };
}
