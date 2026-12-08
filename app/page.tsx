"use client";

import { useMemo, useState } from "react";
import { analyze } from "../lib/readability";
import { JARGON, JargonEntry, baseQuestions } from "../lib/jargon";

const SAMPLE = `Discharge Summary — Internal Medicine

Patient: Mr. X (fictional sample)
Ward: 4 — Acute Medicine        Consultant: Dr. Y (fictional)
Follow-up: Nurse-led review in 3 weeks, phlebotomy monthly.

Presenting complaint: Increased confusion and reduced oral intake for four days.

Background: Known AF on anticoagulation, T2DM on insulin, CKD3, recurrent falls.

Diagnosis: Delirium secondary to UTI vs. dehydration. Sepsis screen negative (CRP 24).

Management: IV antibiotics for 48h then oral co-amoxiclav 625mg TDS x5 days. Encourage oral fluids. Physiotherapy for mobility retraining — mobilising with assistance on discharge. Anticoagulation continued (NOAC). Bloods repeated PRN. Glucose monitoring QDS, insulin dose as per current regimen.

On discharge: Apyrexic, haemodynamically stable. O2 sats 96% RA. No focal neurology.

Plan: Community phlebotomy for FBC/U&E. If confusion recurs, escalate via GP. Red flags: fever, rigors, reduced urine output, new falls.

Discharged on: co-amoxiclav, warfarin (dose per INR), gliclazide, furosemide 40mg mane.`;

interface Hit {
  entry: JargonEntry;
  count: number;
}

function translate(text: string): { text: string; hits: Hit[] } {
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
  return { text: out, hits: hits.sort((a, b) => b.count - a.count) };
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
      `Follow-up is due in ${fu[1]} ${fu[2]}${fu[1] === "1" ? "" : "s"} — book it now`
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

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <header className="mb-8">
          <p className="text-sm font-medium uppercase tracking-wide text-blue-700">
            Discharge Companion
          </p>
          <h1 className="mt-2 text-3xl leading-tight font-semibold">
            Turn a hospital discharge letter into plain English
          </h1>
          <p className="mt-2 max-w-2xl text-slate-600">
            Paste the letter you were sent. See how hard it is to read, translate
            the jargon, and get the checklist you actually need in the next 48
            hours.
          </p>
          <p className="mt-3 text-xs text-slate-500">
            Not medical advice. Your care team decides your care — this tool only
            explains the words already in the letter.
          </p>
        </header>

        <section className="grid gap-6 md:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-medium">The letter as sent</h2>
              <button
                onClick={() => setLetter(SAMPLE)}
                className="text-sm text-blue-700 underline underline-offset-2 hover:text-blue-900"
              >
                Load sample (fictional)
              </button>
            </div>
            <textarea
              value={letter}
              onChange={(e) => setLetter(e.target.value)}
              placeholder="Paste the discharge letter here. Strip names, dates of birth and addresses before you paste."
              className="h-96 w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-sm leading-relaxed shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
            />
          </div>

          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-medium">Reading level</h2>
              {hasText ? (
                <>
                  <div className="mt-3 flex items-end gap-4">
                    <div>
                      <div className="text-4xl font-semibold">{before.grade}</div>
                      <div className="text-xs text-slate-500">letter, as sent</div>
                    </div>
                    <div className="pb-2 text-slate-400">→</div>
                    <div>
                      <div className="text-4xl font-semibold text-blue-700">
                        {after.grade}
                      </div>
                      <div className="text-xs text-slate-500">
                        after jargon pass
                      </div>
                    </div>
                    <div className="ml-auto pb-2 text-right">
                      <div className="text-lg font-medium text-emerald-700">
                        −{delta} grade levels
                      </div>
                      <div className="text-xs text-slate-500">{before.band}</div>
                    </div>
                  </div>
                  <dl className="mt-4 grid grid-cols-4 gap-2 text-center text-sm">
                    {[
                      ["Words", before.words],
                      ["Sentences", before.sentences],
                      ["Long", before.longSentences],
                      ["Hard words", before.hardWords],
                    ].map(([label, v]) => (
                      <div
                        key={label as string}
                        className="rounded-lg bg-slate-50 p-2"
                      >
                        <dt className="text-xs text-slate-500">{label}</dt>
                        <dd className="font-medium">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  Paste a letter to see the reading level. Nothing is uploaded —
                  the numbers are computed in your browser.
                </p>
              )}
            </div>

            {hits.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="font-medium">
                  Jargon translated{" "}
                  <span className="text-sm font-normal text-slate-500">
                    ({hits.length} term{hits.length === 1 ? "" : "s"} found)
                  </span>
                </h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {hits.slice(0, 12).map((h) => (
                    <li key={h.entry.term} className="rounded-lg bg-slate-50 p-2">
                      <span className="font-medium">{h.entry.term}</span>
                      <span className="text-slate-400"> ×{h.count} </span>
                      <span className="text-slate-600">→ {h.entry.plain}</span>
                      {h.entry.note ? (
                        <span className="block text-xs text-slate-500">
                          {h.entry.note}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {hasText && (
          <section className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-medium">48-hour checklist</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {checklist.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={!!done[i]}
                      onChange={(e) =>
                        setDone((d) => ({ ...d, [i]: e.target.checked }))
                      }
                      className="mt-1 h-4 w-4 accent-blue-700"
                      id={`chk-${i}`}
                    />
                    <label
                      htmlFor={`chk-${i}`}
                      className={done[i] ? "text-slate-400 line-through" : ""}
                    >
                      {item}
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-medium">
                Questions to ask at the follow-up
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
                {questions.slice(0, 10).map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {hasText && (
          <section className="mt-8">
            <h2 className="mb-2 font-medium">
              Same letter, first-pass plain English
            </h2>
            <div className="rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap shadow-sm">
              {rewritten}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Rule-based pass, done in your browser. The AI rewrite (full-sentence
              plain English) is the next step and runs server-side — its reading
              level is measured with the same meter above.
            </p>
          </section>
        )}

        {hasText && AI_ENABLED && (
          <section className="mt-8">
            <div className="flex items-center justify-between">
              <h2 className="mb-2 font-medium">
                AI plain-English rewrite (Amazon Bedrock)
              </h2>
              <button
                onClick={callAI}
                disabled={ai.state === "loading"}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {ai.state === "loading" ? "Rewriting…" : "Rewrite with AI"}
              </button>
            </div>
            {ai.state === "done" && ai.text && (
              <>
                <div className="rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap shadow-sm">
                  {ai.text}
                </div>
                <p className="mt-2 text-sm font-medium text-emerald-700">
                  Reading level of the AI rewrite: grade {analyze(ai.text).grade}{" "}
                  (letter as sent: {before.grade})
                </p>
              </>
            )}
            {ai.state === "error" && (
              <p className="text-sm text-red-700">
                AI rewrite unavailable: {ai.error}
              </p>
            )}
            {ai.state !== "done" && ai.state !== "error" && (
              <p className="mt-2 text-xs text-slate-500">
                Server-side rewrite via Amazon Bedrock. The letter is rewritten in
                memory and not stored.
              </p>
            )}
          </section>
        )}

        <footer className="mt-12 border-t border-slate-200 pt-4 text-xs text-slate-500">
          Discharge Companion — an entry in the AWS Amplify “Your Ideas”
          hackathon. Built with the AWS Agent Toolkit Amplify skill. No
          identifiable data is stored or uploaded.
        </footer>
      </div>
    </main>
  );
}
