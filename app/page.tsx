"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { analyze } from "../lib/readability";
import { missingNumbers, translate } from "../lib/jargon";
import { buildChecklist, buildQuestions } from "../lib/checklist";
import { LOCALES, type Locale } from "../lib/locale";
import { SAMPLES } from "../lib/samples";
import { Highlighter, type View } from "./_components/Highlighter";
import { Segmented } from "./_components/Segmented";
import { DatesToRemember } from "./_components/DatesToRemember";
import { Demo } from "./_components/Demo";

const AI_ENABLED = process.env.NEXT_PUBLIC_BEDROCK_ENABLED === "1";

const LOCALE_OPTIONS = (Object.keys(LOCALES) as Locale[]).map((l) => ({
  value: l,
  label: LOCALES[l].label,
}));

const VIEW_OPTIONS: { value: View; label: string }[] = [
  { value: "original", label: "Hospital words" },
  { value: "plain", label: "Plain words" },
];

// Demo link: /?sample=uk or /?sample=us opens with that sample letter.
// The server snapshot is null, so the first render matches the static HTML.
const noSubscribe = () => () => {};
function useSampleParam(): Locale | null {
  return useSyncExternalStore(
    noSubscribe,
    () => {
      const v = new URLSearchParams(window.location.search).get("sample");
      return v === "us" ? "us" : v ? "uk" : null;
    },
    () => null
  );
}

type AiState =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "done"; text: string }
  | { state: "error"; error: string };

export default function Home() {
  const sampleParam = useSampleParam();
  const [typed, setTyped] = useState<string | null>(null);
  const [pickedLocale, setPickedLocale] = useState<Locale | null>(null);
  const [view, setView] = useState<View>("original");
  const [done, setDone] = useState<Record<number, boolean>>({});
  const [ai, setAi] = useState<AiState>({ state: "idle" });

  const locale: Locale = pickedLocale ?? sampleParam ?? "uk";
  const letter = typed ?? (sampleParam ? SAMPLES[sampleParam] : "");
  const L = LOCALES[locale];

  function setLetter(text: string) {
    setTyped(text);
    setAi({ state: "idle" });
  }

  async function callAI() {
    setAi({ state: "loading" });
    try {
      const res = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ letter, locale }),
      });
      const data = await res.json();
      if (res.ok && data.rewrite) setAi({ state: "done", text: data.rewrite });
      else setAi({ state: "error", error: data.reason || data.error || "not available" });
    } catch {
      setAi({ state: "error", error: "no network connection" });
    }
  }

  const before = useMemo(() => analyze(letter), [letter]);
  const result = useMemo(() => translate(letter, locale), [letter, locale]);
  const after = useMemo(() => analyze(result.text), [result.text]);
  const checklist = useMemo(() => buildChecklist(letter, locale), [letter, locale]);
  const questions = useMemo(() => buildQuestions(locale, result.hits), [locale, result.hits]);
  const aiStats = ai.state === "done" ? analyze(ai.text) : null;
  // The rules check the AI: every number in the letter must still be there.
  const aiMissing =
    ai.state === "done" ? missingNumbers(letter, ai.text) : [];
  const hasText = letter.trim().length > 80;
  const hits = result.hits;

  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className="mx-auto max-w-[72ch] px-5 py-14 md:py-20">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-[26px] font-semibold leading-snug tracking-[-0.02em] md:text-3xl">
            Your hospital letter, in{" "}
            <span className="hl" data-view="plain">plain words</span>
          </h1>
          <Segmented label="Country" value={locale} options={LOCALE_OPTIONS} onChange={setPickedLocale} />
        </div>
        <p className="mt-3 text-mut">
          Paste the letter the hospital gave you when you went home. This tool
          marks the hard words and tells you what they mean. It shows how hard
          the letter is to read. It makes a list of things to do in the next 48
          hours.
        </p>
        <p className="mt-2 text-sm text-faint">
          The letter stays on this device. This page does not keep or send it.
        </p>

        <section className="mt-10">
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="letter" className="font-medium">
              The letter
            </label>
            <button
              type="button"
              onClick={() => setLetter(SAMPLES[locale])}
              className="text-sm text-accent underline underline-offset-[3px] hover:text-ink"
            >
              Try a sample {L.label} letter (made up)
            </button>
          </div>
          <textarea
            id="letter"
            value={letter}
            onChange={(e) => setLetter(e.target.value)}
            placeholder="Paste the letter here. First remove names, dates of birth and addresses."
            className="mt-2 h-56 w-full rounded-lg border border-line bg-surface p-4 font-mono text-[13.5px] leading-relaxed placeholder:text-faint focus:border-accent focus:outline-none"
          />
          <p className="mt-2 text-sm text-mut tabular-nums" aria-live="polite">
            {hasText ? (
              <>
                As written:{" "}
                <span className="font-medium text-ink">{L.level(before.grade)}</span>.{" "}
                {before.words} words.{" "}
                {before.longSentences > 0
                  ? `${before.longSentences} sentence${before.longSentences === 1 ? " has" : "s have"} more than 25 words.`
                  : "No very long sentences."}
              </>
            ) : (
              "The reading level shows here when you paste."
            )}
          </p>
        </section>

        {!hasText && <Demo locale={locale} onTry={() => setLetter(SAMPLES[locale])} />}

        {hasText && (
          <div className="settle">
            <section className="mt-10">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-lg font-semibold tracking-[-0.01em]">
                  {hits.length === 0
                    ? "No hard words found"
                    : `${hits.length} hard word${hits.length === 1 ? "" : "s"} marked`}
                </h2>
                <Segmented label="Show the letter with" value={view} options={VIEW_OPTIONS} onChange={setView} />
              </div>
              <Highlighter segments={result.segments} view={view} />
              <p className="mt-3 text-sm text-mut tabular-nums">
                Rules only, no AI. Long medical words{" "}
                <span className="font-medium text-ink">
                  {before.hardWords} → {after.hardWords}
                </span>
                . Reading ease{" "}
                <span className="font-medium text-ink">
                  {before.fleschEase} → {after.fleschEase}
                </span>{" "}
                (higher is easier). Reading level{" "}
                <span className="font-medium text-ink">
                  {L.level(before.grade)} → {L.level(after.grade)}
                </span>
                .
              </p>
              {hits.length > 0 && (
                <details className="mt-4 text-sm">
                  <summary className="cursor-pointer text-accent">
                    See every word the rules changed
                  </summary>
                  <dl className="mt-3 divide-y divide-line border-y border-line">
                    {hits.map((h) => (
                      <div key={h.entry.term} className="flex items-baseline justify-between gap-4 py-2.5">
                        <dt className="shrink-0 font-mono text-[13px] text-ink">
                          {h.entry.term}
                          {h.count > 1 && <span className="ml-1 text-faint">×{h.count}</span>}
                        </dt>
                        <dd className="text-right text-mut">
                          {h.entry.plain}
                          {h.entry.note ? (
                            <span className="block text-xs text-faint">{h.entry.note}</span>
                          ) : null}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </details>
              )}
            </section>

            {AI_ENABLED && (
              <section className="mt-10">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-lg font-semibold tracking-[-0.01em]">
                    Full rewrite with AI
                  </h2>
                  <button
                    type="button"
                    onClick={callAI}
                    disabled={ai.state === "loading"}
                    className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
                  >
                    {ai.state === "loading" ? "Writing…" : "Rewrite with AI"}
                  </button>
                </div>
                {ai.state === "idle" && (
                  <p className="mt-2 text-sm text-mut">
                    The rules change words. The AI also makes the sentences
                    shorter. If you press the button, the letter goes to Amazon
                    Bedrock on AWS. It is not stored. Remove names first.
                  </p>
                )}
                {ai.state === "done" && (
                  <>
                    <div className="mt-3 whitespace-pre-wrap rounded-lg border border-line bg-surface p-4 text-[15.5px] leading-[1.75]">
                      {ai.text}
                    </div>
                    {aiStats && (
                      <p className="mt-2 text-sm text-mut tabular-nums">
                        AI version:{" "}
                        <span className="font-medium text-ink">{L.level(aiStats.grade)}</span>.
                        The letter: {L.level(before.grade)}. Compare each dose
                        and date with the letter. If one is different, use the
                        one in the letter.
                      </p>
                    )}
                    {aiMissing.length > 0 && (
                      <p className="mt-2 text-sm font-medium" style={{ color: "var(--color-danger)" }}>
                        Warning: the AI version does not have these numbers from
                        the letter: {aiMissing.join(", ")}. Use the letter for
                        all doses and dates.
                      </p>
                    )}
                  </>
                )}
                {ai.state === "error" && (
                  <p className="mt-3 text-sm" style={{ color: "var(--color-danger)" }}>
                    The AI rewrite is not available: {ai.error}
                  </p>
                )}
              </section>
            )}

            <section className="mt-10">
              <h2 className="text-lg font-semibold tracking-[-0.01em]">The next 48 hours</h2>
              <ul className="mt-3 space-y-2 text-[15px]">
                {checklist.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id={`chk-${i}`}
                      checked={!!done[i]}
                      onChange={(e) => setDone((d) => ({ ...d, [i]: e.target.checked }))}
                      className="mt-[5px] h-4 w-4"
                    />
                    <label htmlFor={`chk-${i}`} className={done[i] ? "text-faint line-through" : ""}>
                      {item}
                    </label>
                  </li>
                ))}
              </ul>
            </section>

            <DatesToRemember key={letter} letter={letter} locale={locale} />

            <section className="mt-10">
              <h2 className="text-lg font-semibold tracking-[-0.01em]">
                Questions to ask at the follow-up
              </h2>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px]">
                {questions.slice(0, 10).map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ol>
            </section>
          </div>
        )}

        <footer className="mt-16 border-t border-line pt-4 text-xs text-faint">
          Discharge Companion, an entry in the AWS Amplify &ldquo;Your
          Ideas&rdquo; competition. This is not medical advice. It explains the
          words in the letter. Your care team decides your care. In an
          emergency, call {L.emergency}.
        </footer>
      </div>
    </main>
  );
}
