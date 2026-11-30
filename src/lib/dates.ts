// Date helpers. The household runs on Indian time (IST, UTC+05:30) and
// calendar dates are passed around as "YYYY-MM-DD" strings.

export const TIME_ZONE = "Asia/Kolkata";
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidDateString(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function isValidTimeString(value: string): boolean {
  return TIME_RE.test(value);
}

/** Today's date in IST as "YYYY-MM-DD". */
export function todayIST(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Current time in IST as "HH:mm". */
export function nowTimeIST(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
}

/** "YYYY-MM-DD" → Date for a Postgres DATE column (midnight UTC). */
export function toDbDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

/** Date from a Postgres DATE column → "YYYY-MM-DD". */
export function fromDbDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export function addDays(value: string, days: number): string {
  const d = toDbDate(value);
  d.setUTCDate(d.getUTCDate() + days);
  return fromDbDate(d);
}

/** Whole days from `from` to `to` (both "YYYY-MM-DD"). */
export function daysBetween(from: string, to: string): number {
  return Math.round((toDbDate(to).getTime() - toDbDate(from).getTime()) / 86_400_000);
}

/** First and last day of the month that contains `value`. */
export function monthBounds(value: string): { start: string; end: string } {
  const [y, m] = value.split("-").map(Number);
  const start = `${y}-${String(m).padStart(2, "0")}-01`;
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const end = `${y}-${String(m).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
  return { start, end };
}

const LOCALES = { mr: "mr-IN-u-nu-latn", hi: "hi-IN-u-nu-latn", en: "en-IN" } as const;
export type LocaleCode = keyof typeof LOCALES;

/** "2026-11-28" → "28 नोव्हें." / "28 नव॰" / "28 Nov" (Western digits for easy reading). */
export function formatDate(value: string, lang: LocaleCode, withYear = false): string {
  return new Intl.DateTimeFormat(LOCALES[lang], {
    day: "numeric",
    month: "short",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  }).format(toDbDate(value));
}

/** "2026-11-28" → "शनिवार, 28 नोव्हेंबर" */
export function formatLongDate(value: string, lang: LocaleCode): string {
  return new Intl.DateTimeFormat(LOCALES[lang], {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(toDbDate(value));
}

/** "14:05" → "2:05 PM" style, in the chosen language. */
export function formatTime(value: string, lang: LocaleCode): string {
  const [h, m] = value.split(":").map(Number);
  return new Intl.DateTimeFormat(LOCALES[lang], {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2000, 0, 1, h, m)));
}

/** A timestamp → its IST clock time "HH:mm". */
export function timeOfDayIST(value: Date): string {
  return nowTimeIST(value);
}
