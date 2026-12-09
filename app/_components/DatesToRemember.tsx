"use client";

import { useId, useMemo, useState, useSyncExternalStore } from "react";
import { findDateItems, findDischargeDate, formatDay, planEvents } from "../../lib/dates";
import { buildIcs } from "../../lib/ics";
import type { Locale } from "../../lib/locale";

// Today's date on this device (YYYY-MM-DD). The server snapshot is null, so
// the prerendered HTML never holds a date (Next rejects "now" in prerender).
const noSubscribe = () => () => {};
function useToday(): string | null {
  return useSyncExternalStore(
    noSubscribe,
    () => {
      const d = new Date();
      const p = (n: number) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    },
    () => null
  );
}

type Edit = { off?: boolean; date?: string; title?: string };

/**
 * One-off dates from the letter, as calendar reminders. The user ticks each
 * one, can change its date and title, and saves one .ics file. Nothing is
 * sent anywhere. Give it key={letter}, so edits reset when the letter changes.
 * `defaultLeft` replaces today's date when the letter has none, and `compact`
 * leaves out the intro text. The demo uses both.
 */
export function DatesToRemember({
  letter,
  locale,
  defaultLeft,
  compact = false,
}: {
  letter: string;
  locale: Locale;
  defaultLeft?: string;
  compact?: boolean;
}) {
  const today = useToday();
  const uid = useId();
  const found = useMemo(() => findDateItems(letter), [letter]);
  const fromLetter = useMemo(() => findDischargeDate(letter, locale), [letter, locale]);
  const [leftEdit, setLeftEdit] = useState<string | null>(null);
  const [edits, setEdits] = useState<Record<string, Edit>>({});

  const left = leftEdit ?? fromLetter ?? defaultLeft ?? today;
  const events = useMemo(
    () => (left ? planEvents(found, left, locale) : []),
    [found, left, locale]
  );

  const chosen = events
    .filter((e) => !edits[e.id]?.off)
    .map((e) => ({ ...e, date: edits[e.id]?.date || e.date, title: edits[e.id]?.title || e.title }));

  function edit(id: string, patch: Edit) {
    setEdits((all) => ({ ...all, [id]: { ...all[id], ...patch } }));
  }

  function download() {
    const blob = new Blob([buildIcs(chosen)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hospital-letter-dates.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="mt-10" aria-labelledby={`${uid}-h`} data-dates>
      <h2 id={`${uid}-h`} className="text-lg font-semibold tracking-[-0.01em]">
        Dates to remember
      </h2>
      {found.items.length === 0 ? (
        <p className="mt-2 text-[15px] text-mut">
          The letter has no one-off dates, like &ldquo;review in 3 weeks&rdquo;.
          So there is nothing to add to a calendar.
        </p>
      ) : (
        <>
          {!compact && (
            <p className="mt-2 text-[15px] text-mut">
              Each date becomes a reminder in your calendar, a few days early, so
              there is time to check it is booked. The reminder says who to
              contact and why. Things you do every day are not here.
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <label htmlFor={`${uid}-left`} className="font-medium">
              Date you left hospital
            </label>
            <input
              id={`${uid}-left`}
              type="date"
              value={left ?? ""}
              onChange={(e) => setLeftEdit(e.target.value || null)}
              className="rounded-md border border-line bg-surface px-2 py-1 tabular-nums focus:border-accent focus:outline-none"
            />
            <span className="text-faint">
              {leftEdit ? "You changed this." : fromLetter ? "From the letter." : defaultLeft ? "A sample date." : "Today. Change it if you left on another day."}
            </span>
          </div>

          <ul className="mt-4 space-y-3">
            {events.map((e) => {
              const ed = edits[e.id] ?? {};
              return (
                <li key={e.id} className="rounded-lg border border-line bg-surface p-3">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={!ed.off}
                      onChange={(x) => edit(e.id, { off: !x.target.checked })}
                      aria-label={`Add "${ed.title || e.title}" to the calendar`}
                      className="mt-[9px] h-4 w-4 shrink-0"
                    />
                    <div className={`min-w-0 flex-1 ${ed.off ? "opacity-50" : ""}`}>
                      <textarea
                        rows={2}
                        value={ed.title ?? e.title}
                        onChange={(x) => edit(e.id, { title: x.target.value.replace(/\n/g, " ") })}
                        aria-label="Reminder title"
                        className="block w-full resize-none rounded-md border border-transparent bg-transparent px-1 py-1 font-medium leading-snug [field-sizing:content] hover:border-line focus:border-accent focus:outline-none"
                      />
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 px-1 text-sm text-mut">
                        <span>Reminder on</span>
                        <input
                          type="date"
                          value={ed.date || e.date}
                          onChange={(x) => edit(e.id, { date: x.target.value })}
                          aria-label="Reminder date"
                          className="rounded-md border border-line bg-paper px-2 py-0.5 tabular-nums focus:border-accent focus:outline-none"
                        />
                        <span className="tabular-nums">
                          {e.kind === "course"
                            ? `Last day on or before ${formatDay(e.due, locale)}.`
                            : `Due about ${formatDay(e.due, locale)}.`}
                        </span>
                      </div>
                      <p className="mt-1 px-1 text-sm text-faint">
                        The letter says: &ldquo;{e.quote}&rdquo;
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={download}
              disabled={chosen.length === 0}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
            >
              Add to calendar ({chosen.length})
            </button>
            <p className="text-sm text-faint">
              This saves a short note to your calendar app. It has no name in it.
            </p>
          </div>
        </>
      )}
    </section>
  );
}
