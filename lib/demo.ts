/**
 * The how-to-use demo on the empty page. One script of scenes drives both the
 * desktop frame and the phone frame, so they always show the same step.
 *
 * Pure code: no React, no timers. The component owns the clock and calls
 * `step()` with what happened.
 */

import type { Locale } from "./locale.ts";
import { SAMPLES } from "./samples.ts";

export type DemoStep = 1 | 2 | 3;

export interface Scene {
  step: DemoStep;
  /** What the frames show. */
  part: "letter" | "words" | "dates";
  view: "original" | "plain";
  /** Says what happens in this scene. Read out by screen readers. */
  caption: string;
  /** How long the scene stays when the demo plays by itself. */
  ms: number;
}

export const STEP_COUNT = 3;

export const SCENES: Scene[] = [
  { step: 1, part: "letter", view: "original", ms: 4000,
    caption: "Paste the letter from the hospital, or try a sample. Pick UK or US." },
  { step: 2, part: "words", view: "original", ms: 4000,
    caption: "Hard words are marked. Tap one to see what it means." },
  { step: 2, part: "words", view: "plain", ms: 3500,
    caption: "Switch to Plain words to read the letter in everyday words." },
  { step: 3, part: "dates", view: "original", ms: 4500,
    caption: "Dates in the letter become reminders. Add them to your calendar." },
];

/** The word the demo taps in step 2. Each one is in the sample letter. */
export const DEMO_WORD: Record<Locale, string> = { uk: "tds", us: "bid" };

/** The paragraph of the sample letter that holds the demo word. */
export function demoParagraph(locale: Locale): string {
  const word = new RegExp(`\\b${DEMO_WORD[locale]}\\b`, "i");
  return SAMPLES[locale].split(/\n\n/).find((p) => word.test(p)) ?? SAMPLES[locale];
}

/** `?demo=1|2|3` opens that step and holds it still. Anything else: null. */
export function sceneFromParam(value: string | null): number | null {
  if (value === null || !/^[1-3]$/.test(value)) return null;
  return SCENES.findIndex((s) => s.step === Number(value));
}

export interface DemoState {
  index: number;
  /** null: the user has not pressed Play or Pause yet. */
  userPlaying: boolean | null;
}

export type DemoEvent = "tick" | "next" | "back" | "play" | "pause";

/**
 * Plays by itself unless the user asked for less motion, or the page was
 * opened at a fixed step. A choice by the user always wins.
 */
export function isPlaying(s: DemoState, reducedMotion: boolean, fixedStep: boolean): boolean {
  return s.userPlaying ?? (!reducedMotion && !fixedStep);
}

export function step(s: DemoState, e: DemoEvent): DemoState {
  const n = SCENES.length;
  switch (e) {
    case "tick":
      return { ...s, index: (s.index + 1) % n };
    // Back and Next mean the user took control, so the demo stops playing.
    case "next":
      return { index: (s.index + 1) % n, userPlaying: false };
    case "back":
      return { index: (s.index - 1 + n) % n, userPlaying: false };
    case "play":
      return { ...s, userPlaying: true };
    case "pause":
      return { ...s, userPlaying: false };
  }
}
