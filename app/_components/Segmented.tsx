"use client";

/** A small row of buttons. One button is on at a time. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex shrink-0 rounded-lg border border-line bg-surface p-0.5 text-sm"
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={
              on
                ? "rounded-md bg-ink px-3 py-1 font-medium text-paper"
                : "rounded-md px-3 py-1 text-mut hover:text-ink"
            }
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
