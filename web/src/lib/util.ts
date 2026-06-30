// Small shared utilities: ids, date math, and display formatting.

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Whole-day difference: date minus now. Negative = in the past. */
export function daysUntil(dateStr: string, now: Date = new Date()): number {
  if (!dateStr) return Infinity;
  const target = startOfDay(new Date(dateStr + "T00:00:00"));
  const base = startOfDay(now);
  const ms = target.getTime() - base.getTime();
  return Math.round(ms / 86400000);
}

export interface Countdown {
  text: string;
  tone: "overdue" | "soon" | "";
}

export function formatCountdown(
  dateStr: string,
  now: Date = new Date(),
): Countdown {
  const d = daysUntil(dateStr, now);
  if (d < 0) {
    const n = -d;
    return { text: `${n} day${n === 1 ? "" : "s"} overdue`, tone: "overdue" };
  }
  if (d === 0) return { text: "today", tone: "soon" };
  if (d <= 2) return { text: `in ${d} day${d === 1 ? "" : "s"}`, tone: "soon" };
  return { text: `in ${d} days`, tone: "" };
}

/** "2026-07-02" -> { day: "02", den: "/07" } for big editorial numerals. */
export function dateFrac(dateStr: string): { day: string; den: string } {
  if (!dateStr) return { day: "--", den: "" };
  const [, m, d] = dateStr.split("-");
  return { day: d ?? "--", den: m ? `/${m}` : "" };
}

/** "2026-07-02" -> "02/07" */
export function shortDate(dateStr?: string): string {
  if (!dateStr) return "—";
  const [, m, d] = dateStr.split("-");
  return `${d}/${m}`;
}

export function todayISO(now: Date = new Date()): string {
  return startOfDay(now).toLocaleDateString("en-CA"); // yyyy-mm-dd
}
