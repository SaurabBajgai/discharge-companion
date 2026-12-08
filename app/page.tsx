"use client";

import { useEffect, useMemo, useState } from "react";
import { analyze } from "../lib/readability";
import { baseQuestions, translate, type JargonEntry } from "../lib/jargon";

const SAMPLE = `Discharge Summary - Internal Medicine

Patient: Mr. X (fictional sample)
Ward: 4, Acute Medicine        Consultant: Dr. Y (fictional)
Follow-up: Nurse-led review in 3 weeks, community phlebotomy monthly.

Presenting complaint: Four-day history of increasing confusion, reduced oral intake and two witnessed falls at home, found by his wife on the morning of admission.

Background: Atrial fibrillation on anticoagulation, type 2 diabetes on insulin, CKD3 with recurrent falls and one prior admission under the orthogeriatric team.

Diagnosis: Delirium secondary to urinary sepsis against a background of dehydration; sepsis screen negative (CRP 24) and blood cultures to date have produced no growth.

Management: Intravenous antibiotics for 48 hours, stepped down to oral co-amoxiclav 625mg TDS for a further 5 days, with oral fluids encouraged between meals and physiotherapy for mobility retraining, at this stage mobilising with the assistance of one person and reviewed twice daily by the therapy team.

On discharge: Apyrexic for 72 hours, haemodynamically stable, and oxygen saturations of 96% on room air with no focal neurology demonstrated on examination throughout the admission.

Plan: Community phlebotomy for FBC, U&E and INR monitoring, glucose monitoring QDS with insulin doses as per the current regimen, and if the confusion recurs escalate via the GP in the first instance.

Noted red flags: fever, rigors, reduced urine output or further falls.

Discharged on: co-amoxiclav, warfarin at a dose per the latest INR, gliclazide and furosemide 40mg mane.`;

interface Hit {
  entry: JargonEntry;
  count: number;
}

const BASE_CHECKLIST = [
  "Read the medication list and match it against the tablets at home",
  "Note which tablets are new and which have stopped",
  "Confirm the GP practice received this letter",
  "Collect or order any new prescriptions",
  "Book the follow-up appointment mentioned in the letter",
  "Save the ward and GP phone numbers in the phone",
];

function buildChecklist(letter: string): string[] {
  const items = [...BASE_CHECKLIST];
  const fu = letter.match(
    /follow[- ]?up[^.\n]{0,100}?in\s+(\d+)\s+(day|week|month)/i
  );
  if (fu) {
    items.push(
      `Follow-up is due in ${fu[1]} ${fu[2]}${fu[1] === "1" ? "" : "s"}. Book it now.`
    );
  }
  if (/anticoagul|warfarin|heparin|NOAC/i.test(letter)) {
    items.push(
      "If a blood thinner is in the list, ask the GP what bleeding signs to watch for"
    );
  }
  if (/insulin|gliclazide|glucose/i.test(letter)) {
    items.push(
      "Ask who monitors sugar levels at home and who to call about insulin doses"
    );
  }
  return items;
}

function band(g: number): string {
  if (g <= 6) return "primary school";
  if (g <= 9) return "school age";
  if (g <= 12) return "GCSE";
  if (g <= 16) return "A level";
  return "university";
}

export default function Home() {
  const [letter, setLetter] = useState("");
  const [done, setDone] = useState<Record<number, boolean>>({});
  const [ai, setAi] = useState<
    { state: "idle" | "loading" | "done" | "error"; text?: string; error?: string }
  >({ state: "idle" });

  const AI_ENABLED = process.env.NEXT_PUBLIC_BEDROCK_ENABLED === "1";

  async function callAI() {
    setAi({ state: "loading" });
    try {
      const res = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ letter }),
      });
      const data = await res.json();
      if (res.ok && data.rewrite) {
        setAi({ state: "done", text: data.rewrite });
      } else {
        setAi({ state: "error", error: data.reason || data.error || "unavailable" });
      }
    } catch {
      setAi({ state: "error", error: "network error" });
    }
  }

  const before = useMemo(() => analyze(letter), [letter]);
  const { text: rewritten, hits } = useMemo(() => translate(letter), [letter]);
  const after = useMemo(() => analyze(rewritten), [rewritten]);
  const checklist = useMemo(() => buildChecklist(letter), [letter]);
  const questions = useMemo(() => {
    const q = baseQuestions();
    for (const h of hits.slice(0, 4)) {
      if (h.entry.note) q.push(`Ask about "${h.entry.term}" — ${h.entry.note}`);
    }
    return q;
  }, [hits]);
  const hasText = letter.trim().length > 80;
  const delta = Math.round((before.grade - after.grade) * 10) / 10;
  const aiGrade = ai.text ? analyze(ai.text) : null;

  // Deep link for demos: /?sample=1 loads the synthetic letter immediately.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("sample") === "1" && letter.trim() === "") setLetter(SAMPLE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className="mx-auto max-w-[72ch] px-5 py-14 md:py-20">
        <h1 className="text-[26px] font-semibold leading-snug tracking-[-0.02em] md:text-3xl">
          Hospital discharge letters, in plain English
        </h1>
        <p className="mt-3 text-mut">
          Paste the letter the hospital sent you. This tool translates the
          jargon, tells you how hard it reads, and drafts the 48-hour checklist
          you were supposed to work out alone at 11pm.
        </p>
        <p className="mt-2 text-sm text-faint">
          Nothing you paste leaves this browser tab. Every number is computed
          locally; nothing is stored.
        </p>

        <section className="mt-10">
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="letter" className="font-medium">
              The letter
            </label>
            <button
              onClick={() => setLetter(SAMPLE)}
              className="text-sm text-accent underline underline-offset-[3px] hover:text-ink"
            >
              Load the sample (fictional)
            </button>
          </div>
          <textarea
            id="letter"
            value={letter}
            onChange={(e) => setLetter(e.target.value)}
            placeholder="Paste the discharge letter here. Strip names, dates of birth and addresses before you paste."
            className="mt-2 h-72 w-full rounded-lg border border-line bg-surface p-4 font-mono text-[13.5px] leading-relaxed placeholder:text-faint focus:border-accent focus:outline-none"
          />
          <p className="mt-2 text-sm text-mut tabular-nums" aria-live="polite">
            {hasText ? (
              <>
                As written, this reads at{" "}
                <span className="font-medium text-ink">grade {before.grade}</span>{" "}
                ({band(before.grade)} level) · {before.words} words ·{" "}
                {before.longSentences > 0
                  ? `${before.longSentences} sentence${before.longSentences === 1 ? "" : "s"} over 25 words`
                  : "no overly long sentences"}
              </>
            ) : (
              "Reading level appears here as you paste."
            )}
          </p>
        </section>

        {hasText && (
          <div className="settle">
            <section className="mt-10">
              <h2 className="text-lg font-semibold tracking-[-0.01em]">
                The jargon, translated
              </h2>
              <p className="mt-1 text-mut">
                {hits.length === 0
                  ? "No clinical jargon found — the pass found nothing to change."
                  : `${hits.length} term${hits.length === 1 ? "" : "s"} found and swapped below.`}
              </p>
              {hits.length > 0 && (
                <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
                  {hits.slice(0, 14).map((h) => (
                    <div
                      key={h.entry.term}
                      className="flex items-baseline justify-between gap-4 py-2.5"
                    >
                      <dt className="shrink-0 font-mono text-[13px] text-ink">
                        {h.entry.term}
                        {h.count > 1 && (
                          <span className="ml-1 text-faint">×{h.count}</span>
                        )}
                      </dt>
                      <dd className="text-right text-mut">
                        {h.entry.plain}
                        {h.entry.note ? (
                          <span className="block text-xs text-faint">
                            {h.entry.note}
                          </span>
                        ) : null}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>

            <section className="mt-10">
              <h2 className="text-lg font-semibold tracking-[-0.01em]">
                Same letter, first-pass plain English
              </h2>
              <div className="mt-3 rounded-lg border border-line bg-surface whitespace-pre-wrap p-4 font-mono text-[13.5px] leading-relaxed">
                {rewritten}
              </div>
              <p className="mt-2 text-sm text-mut tabular-nums">
                Rule pass, no AI. Long medical words{" "}
                <span className="font-medium text-ink">
                  {before.hardWords} → {after.hardWords}
                </span>
                , readability score{" "}
                <span className="font-medium text-ink">
                  {before.fleschEase} → {after.fleschEase}
                </span>{" "}
                (higher is easier), grade{" "}
                <span className="font-medium text-ink">
                  {before.grade} → {after.grade}
                </span>
                {delta >= 1 ? (
                  <> ({delta} grade level{delta === 1 ? "" : "s"} lower).</>
                ) : (
                  <>. The full rewrite is the AI pass below.</>
                )}
              </p>
            </section>

            {AI_ENABLED && (
              <section className="mt-10">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-lg font-semibold tracking-[-0.01em]">
                    AI full rewrite
                  </h2>
                  <button
                    onClick={callAI}
                    disabled={ai.state === "loading"}
                    className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
                  >
                    {ai.state === "loading" ? "Rewriting…" : "Rewrite with AI"}
                  </button>
                </div>
                {ai.state === "done" && ai.text && (
                  <>
                    <div className="mt-3 rounded-lg border border-line bg-surface p-4 text-sm leading-relaxed whitespace-pre-wrap">
                      {ai.text}
                    </div>
                    {aiGrade && (
                      <p className="mt-2 text-sm text-mut tabular-nums">
                        AI version reads at{" "}
                        <span className="font-medium text-ink">
                          grade {aiGrade.grade}
                        </span>{" "}
                        (original: {before.grade}). Rewritten in memory via
                        Amazon Bedrock; nothing is stored.
                      </p>
                    )}
                  </>
                )}
                {ai.state === "error" && (
                  <p
                    className="mt-3 text-sm"
                    style={{ color: "var(--color-danger)" }}
                  >
                    AI rewrite unavailable: {ai.error}
                  </p>
                )}
                {ai.state === "idle" && (
                  <p className="mt-2 text-xs text-faint">
                    A server-side full-sentence rewrite via Amazon Bedrock. The
                    letter is rewritten in memory and not stored.
                  </p>
                )}
              </section>
            )}

            <section className="mt-10">
              <h2 className="text-lg font-semibold tracking-[-0.01em]">
                The next 48 hours
              </h2>
              <ul className="mt-3 space-y-2 text-[15px]">
                {checklist.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id={`chk-${i}`}
                      checked={!!done[i]}
                      onChange={(e) =>
                        setDone((d) => ({ ...d, [i]: e.target.checked }))
                      }
                      className="mt-[5px] h-4 w-4"
                    />
                    <label
                      htmlFor={`chk-${i}`}
                      className={done[i] ? "text-faint line-through" : ""}
                    >
                      {item}
                    </label>
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-10">
              <h2 className="text-lg font-semibold tracking-[-0.01em]">
                Questions to take to the follow-up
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
          Ideas&rdquo; competition. Not medical advice: it explains the words in
          the letter; your care team decides your care.
        </footer>
      </div>
    </main>
  );
}
