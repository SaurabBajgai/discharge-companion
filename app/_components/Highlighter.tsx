"use client";

import { useState, type KeyboardEvent } from "react";
import type { Segment } from "../../lib/jargon";

export type View = "original" | "plain";

/**
 * The letter with each jargon term marked. Tap or press Enter on a mark to see
 * what it means. In the plain view, each mark shows the plain word instead.
 * `selected` lets the demo choose the word; the page leaves it out.
 */
export function Highlighter({
  segments,
  view,
  selected: fixedSelected,
}: {
  segments: Segment[];
  view: View;
  selected?: string | null;
}) {
  const [picked, setSelected] = useState<string | null>(null);
  const selected = fixedSelected === undefined ? picked : fixedSelected;
  const entry = selected
    ? segments.find((s) => s.entry?.term.toLowerCase() === selected)?.entry
    : undefined;

  function pick(term: string) {
    const key = term.toLowerCase();
    setSelected((cur) => (cur === key ? null : key));
  }

  function onKey(e: KeyboardEvent, term: string) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(term);
    }
  }

  const sameWord = entry && entry.plain.toLowerCase() === entry.term.toLowerCase();

  return (
    <div>
      <div className="mt-3 whitespace-pre-wrap rounded-lg border border-line bg-surface p-4 text-[15.5px] leading-[1.75] md:p-5">
        {segments.map((s, i) => {
          const text = view === "plain" ? s.plain : s.original;
          if (!s.entry) return <span key={i}>{text}</span>;
          const term = s.entry.term;
          return (
            <mark
              key={i}
              role="button"
              tabIndex={0}
              className="hl"
              data-view={view}
              aria-pressed={selected === term.toLowerCase()}
              aria-label={`${s.original}: tap to see what it means`}
              onClick={() => pick(term)}
              onKeyDown={(e) => onKey(e, term)}
            >
              {text}
            </mark>
          );
        })}
      </div>
      <div
        aria-live="polite"
        className="sticky bottom-3 mt-3 rounded-lg border border-line bg-paper/95 p-3 text-sm shadow-sm backdrop-blur"
      >
        {entry ? (
          <>
            <p>
              <span className="font-mono text-[13px]">{entry.term}</span>
              {sameWord ? null : (
                <>
                  {" "}means <span className="font-medium">{entry.plain}</span>
                </>
              )}
            </p>
            {entry.note ? <p className="mt-0.5 text-mut">{entry.note}</p> : null}
          </>
        ) : (
          <p className="text-mut">Tap a marked word to see what it means.</p>
        )}
      </div>
    </div>
  );
}
