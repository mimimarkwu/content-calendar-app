import { describe, it, expect } from "vitest";
import { daysUntil, formatCountdown, shortDate, dateFrac } from "@/lib/util";

const NOW = new Date(2026, 5, 15, 9, 0, 0); // 2026-06-15
const at = (days: number) => {
  const d = new Date(NOW);
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-CA");
};

describe("daysUntil", () => {
  it("today = 0", () => expect(daysUntil(at(0), NOW)).toBe(0));
  it("future positive", () => expect(daysUntil(at(5), NOW)).toBe(5));
  it("past negative", () => expect(daysUntil(at(-3), NOW)).toBe(-3));
  it("ignores time of day", () => {
    expect(daysUntil(at(1), new Date(2026, 5, 15, 23, 59))).toBe(1);
  });
});

describe("formatCountdown", () => {
  it("overdue tone", () => {
    const c = formatCountdown(at(-2), NOW);
    expect(c.tone).toBe("overdue");
    expect(c.text).toBe("2 days overdue");
  });
  it("today is soon", () => expect(formatCountdown(at(0), NOW)).toEqual({ text: "today", tone: "soon" }));
  it("within 2 days is soon", () => expect(formatCountdown(at(2), NOW).tone).toBe("soon"));
  it("3+ days has no tone", () => expect(formatCountdown(at(5), NOW).tone).toBe(""));
  it("singular day", () => expect(formatCountdown(at(-1), NOW).text).toBe("1 day overdue"));
});

describe("shortDate / dateFrac", () => {
  it("shortDate dd/mm", () => expect(shortDate("2026-07-02")).toBe("02/07"));
  it("shortDate empty -> dash", () => expect(shortDate(undefined)).toBe("—"));
  it("dateFrac splits", () => expect(dateFrac("2026-07-02")).toEqual({ day: "02", den: "/07" }));
});
