"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  DEMO_WORD,
  type DemoEvent,
  type DemoState,
  SCENES,
  STEP_COUNT,
  type Scene,
  demoParagraph,
  isPlaying,
  sceneFromParam,
  step,
} from "../../lib/demo";
import { analyze } from "../../lib/readability";
import { translate } from "../../lib/jargon";
import { LOCALES, type Locale } from "../../lib/locale";
import { SAMPLES } from "../../lib/samples";
import { DatesToRemember } from "./DatesToRemember";
import { Highlighter } from "./Highlighter";
import { Segmented } from "./Segmented";

// Browser-only values. Each server snapshot is a fixed value, so the
// prerendered HTML is the same on every request.
const noSubscribe = () => () => {};
function useParam(name: string): string | null {
  return useSyncExternalStore(
    noSubscribe,
    () => new URLSearchParams(window.location.search).get(name),
    () => null
  );
}
const MOTION = "(prefers-reduced-motion: reduce)";
function subscribeMotion(onChange: () => void) {
  const m = window.matchMedia(MOTION);
  m.addEventListener("change", onChange);
  return () => m.removeEventListener("change", onChange);
}
function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeMotion, () => window.matchMedia(MOTION).matches, () => false);
}

// The frames show the real page parts at a smaller size. Content is laid out
// at a real screen width, then zoomed to fit the frame. The phone zoom is in
// globals.css (.demo-phone), because it changes with the screen width.
const DESKTOP = { width: 760, zoom: 0.8, height: 400 };
const PHONE = { width: 360, height: 500 };

const noop = () => {};

/**
 * How to use the app, played on a desktop frame and a phone frame. One script
 * drives both. On a narrow screen only the phone frame shows.
 */
export function Demo({ locale, onTry }: { locale: Locale; onTry: () => void }) {
  const fixedIndex = sceneFromParam(useParam("demo"));
  const date = useParam("date");
  const reduced = useReducedMotion();
  const [state, setState] = useState<DemoState | null>(null);

  // Until the user acts, the demo starts at ?demo=N or at the first scene.
  const current: DemoState = state ?? { index: fixedIndex ?? 0, userPlaying: null };
  const playing = isPlaying(current, reduced, fixedIndex !== null);
  const scene = SCENES[current.index];
  const { index } = current;
  const { ms } = scene;

  function send(e: DemoEvent) {
    setState((s) => step(s ?? current, e));
  }

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(
      () => setState((s) => step(s ?? { index, userPlaying: null }, "tick")),
      ms
    );
    return () => clearTimeout(t);
  }, [playing, index, ms]);

  const fixedDate = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined;
  const screen = <Screen scene={scene} locale={locale} date={fixedDate} />;

  return (
    <section aria-labelledby="demo-h" className="mt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="demo-h" className="text-lg font-semibold tracking-[-0.01em]">
          How it works
        </h2>
        <button
          type="button"
          onClick={onTry}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Try it yourself
        </button>
      </div>
      <p className="mt-1 text-sm text-faint">
        A made-up {LOCALES[locale].label} letter. Tap the frames to stop the demo.
      </p>

      {/* Wider than the text column on large screens, centred under it. */}
      <div className="mt-5 lg:mx-[calc((100%-60rem)/2)]">
        <div className="flex items-start justify-center gap-6">
          <div className="hidden lg:block">
            <DesktopFrame onPause={() => send("pause")}>{screen}</DesktopFrame>
          </div>
          <PhoneFrame onPause={() => send("pause")}>{screen}</PhoneFrame>
        </div>
      </div>

      <div className="mx-auto mt-5 max-w-[34rem]">
        <ol className="flex gap-1.5" aria-hidden="true">
          {Array.from({ length: STEP_COUNT }, (_, i) => (
            <li
              key={i}
              className={`h-1 flex-1 rounded-full ${i + 1 <= scene.step ? "bg-accent" : "bg-line"}`}
            />
          ))}
        </ol>
        {/* Read out only when the user moves the demo, not on each automatic step. */}
        <p id="demo-caption" className="mt-3 text-[15px]" aria-live={playing ? "off" : "polite"}>
          <span className="font-medium tabular-nums">
            Step {scene.step} of {STEP_COUNT}.
          </span>{" "}
          {scene.caption}
        </p>
        <div className="mt-3 flex gap-2" role="group" aria-label="Demo controls">
          <ControlButton onClick={() => send("back")}>Back</ControlButton>
          <ControlButton onClick={() => send(playing ? "pause" : "play")} pressed={!playing}>
            {playing ? "Pause" : "Play"}
          </ControlButton>
          <ControlButton onClick={() => send("next")}>Next</ControlButton>
        </div>
      </div>
    </section>
  );
}

function ControlButton({
  children,
  onClick,
  pressed,
}: {
  children: ReactNode;
  onClick: () => void;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className="min-h-11 min-w-16 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink hover:border-mut"
    >
      {children}
    </button>
  );
}

/** One scene, built from the real page parts and the real engine. */
function Screen({ scene, locale, date }: { scene: Scene; locale: Locale; date?: string }) {
  const L = LOCALES[locale];
  const letter = SAMPLES[locale];
  const level = useMemo(() => analyze(letter), [letter]);
  const words = useMemo(() => translate(demoParagraph(locale), locale), [locale]);

  if (scene.part === "letter") {
    return (
      <div>
        <div className="flex items-center justify-between gap-3">
          <p className="font-medium">The letter</p>
          <Segmented
            label="Country"
            value={locale}
            options={(Object.keys(LOCALES) as Locale[]).map((l) => ({ value: l, label: LOCALES[l].label }))}
            onChange={noop}
          />
        </div>
        <p className="mt-1 text-sm text-accent underline underline-offset-[3px]">
          Try a sample {L.label} letter (made up)
        </p>
        <div className="relative mt-2 h-[22rem] overflow-hidden whitespace-pre-wrap rounded-lg border border-accent bg-surface p-4 font-mono text-[13px] leading-relaxed">
          {letter}
          <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-surface" />
        </div>
        <p className="mt-2 text-sm text-mut tabular-nums">
          As written: <span className="font-medium text-ink">{L.level(level.grade)}</span>.{" "}
          {level.words} words.
        </p>
      </div>
    );
  }

  if (scene.part === "words") {
    return (
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="text-lg font-semibold tracking-[-0.01em]">Hard words marked</p>
          <Segmented
            label="Show the letter with"
            value={scene.view}
            options={[
              { value: "original", label: "Hospital words" },
              { value: "plain", label: "Plain words" },
            ]}
            onChange={noop}
          />
        </div>
        <Highlighter segments={words.segments} view={scene.view} selected={DEMO_WORD[locale]} />
      </div>
    );
  }

  return (
    <div className="[&>section]:mt-0">
      <DatesToRemember letter={letter} locale={locale} defaultLeft={date} compact />
    </div>
  );
}

/** The frame contents are a picture of the app: not focusable, not read out. */
function Viewport({
  width,
  zoom,
  className,
  height,
  children,
}: {
  width: number;
  zoom?: number;
  className?: string;
  height: number;
  children: ReactNode;
}) {
  return (
    <div className="relative overflow-hidden bg-paper" style={{ height }}>
      <div inert className={`p-5 ${className ?? ""}`} style={zoom ? { width, zoom } : { width }}>
        {children}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-paper" />
    </div>
  );
}

function DesktopFrame({ children, onPause }: { children: ReactNode; onPause: () => void }) {
  return (
    <div
      onClick={onPause}
      className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm"
      style={{ width: DESKTOP.width * DESKTOP.zoom + 2 }}
    >
      <div className="flex h-8 items-center border-b border-line bg-surface px-3">
        <span className="mx-auto rounded-md bg-paper px-3 py-0.5 font-mono text-[11px] text-faint">
          discharge-companion.amplify.app
        </span>
      </div>
      <Viewport width={DESKTOP.width} zoom={DESKTOP.zoom} height={DESKTOP.height}>
        {children}
      </Viewport>
    </div>
  );
}

function PhoneFrame({ children, onPause }: { children: ReactNode; onPause: () => void }) {
  return (
    <div
      onClick={onPause}
      className="demo-phone overflow-hidden rounded-[2rem] border-[6px] border-ink bg-surface shadow-sm"
    >
      <div className="mx-auto h-4 w-20 rounded-b-xl bg-ink" />
      <Viewport width={PHONE.width} className="demo-phone-zoom" height={PHONE.height}>
        {children}
      </Viewport>
    </div>
  );
}
