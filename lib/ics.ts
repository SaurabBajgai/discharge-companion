/**
 * Writes a calendar file (.ics, RFC 5545) in the browser. Nothing is sent
 * anywhere: the user saves the file and opens it in their calendar app.
 *
 * Each event is an all-day event (a DATE value, so no time zone can move it)
 * with one alert at 9:00 on that day.
 */

export interface IcsEvent {
  /** YYYY-MM-DD */
  date: string;
  title: string;
  description: string;
}

export interface IcsOptions {
  /** DTSTAMP, like 20261208T090000Z. Default: now. */
  stamp?: string;
  /** Unique id for event i. Default: a random UUID. Nothing is stored. */
  uid?: (i: number) => string;
}

/** Text escaping from RFC 5545 section 3.3.11. */
function escapeText(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Lines longer than 75 bytes are folded: CRLF, then one space. */
function fold(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = "";
  let bytes = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // the next lines start with a space
    if (bytes + n > limit) {
      out.push(cur);
      cur = "";
      bytes = 0;
    }
    cur += ch;
    bytes += n;
  }
  out.push(cur);
  return out.join("\r\n ");
}

const compact = (iso: string) => iso.replaceAll("-", "");
function nextDay(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function buildIcs(events: IcsEvent[], opts: IcsOptions = {}): string {
  const stamp = opts.stamp ?? new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const uid = opts.uid ?? (() => `${crypto.randomUUID()}@discharge-companion`);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Discharge Companion//Dates to remember//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  events.forEach((e, i) => {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${uid(i)}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(e.date)}`,
      `DTEND;VALUE=DATE:${compact(nextDay(e.date))}`,
      `SUMMARY:${escapeText(e.title)}`,
      `DESCRIPTION:${escapeText(e.description)}`,
      "TRANSP:TRANSPARENT",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeText(e.title)}`,
      "TRIGGER;RELATED=START:PT9H",
      "END:VALARM",
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
