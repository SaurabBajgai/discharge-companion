/**
 * UK and US settings. The user picks one with the switch at the top of the page.
 * Each value here is a word or number that is different between the two
 * health systems. The jargon table uses the tokens {emergency} and {doctor}.
 */

export type Locale = "uk" | "us";

export interface LocaleInfo {
  label: string;
  emergency: string; // emergency phone number
  doctor: string; // the family doctor outside hospital
  doctorPlace: string; // where that doctor works
  /** Words for the reading level. The engine gives a US school grade. */
  level: (grade: number) => string;
}

export const LOCALES: Record<Locale, LocaleInfo> = {
  uk: {
    label: "UK",
    emergency: "999",
    doctor: "GP",
    doctorPlace: "GP practice",
    // A US grade plus 5 gives the reading age in years.
    level: (g) => `reading age ${Math.round(g + 5)}`,
  },
  us: {
    label: "US",
    emergency: "911",
    doctor: "primary care doctor",
    doctorPlace: "primary care office",
    level: (g) => `US grade ${g}`,
  },
};

export function fill(text: string, locale: Locale): string {
  const l = LOCALES[locale];
  return text.replaceAll("{emergency}", l.emergency).replaceAll("{doctor}", l.doctor);
}
