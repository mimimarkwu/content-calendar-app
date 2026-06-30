import { describe, it, expect } from "vitest";
import {
  computeUrgency,
  deriveProgressState,
  detectBadgeMismatch,
  sortByUrgency,
} from "@/lib/logic";
import type { ContentEntry, Task, TaskStatus, TaskType } from "@/lib/types";

const NOW = new Date(2026, 5, 15, 12, 0, 0); // 2026-06-15 noon local

function offset(days: number): string {
  const d = new Date(NOW);
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-CA");
}

let tid = 0;
function task(type: TaskType, status: TaskStatus, contentId = "c1"): Task {
  return { id: `t${tid++}`, contentId, projectInherited: false, type, status, createdAt: "" };
}

function entry(over: Partial<ContentEntry> = {}): ContentEntry {
  return {
    id: "c1",
    title: "x",
    platformId: "youtube",
    publishDate: offset(10),
    progressState: "Not Started",
    urgencyRank: "On Track",
    overrideLockedByUser: false,
    isSponsored: false,
    createdAt: "",
    ...over,
  };
}

describe("deriveProgressState", () => {
  it("no tasks -> Not Started", () => {
    expect(deriveProgressState([])).toBe("Not Started");
  });
  it("all not started -> Not Started", () => {
    expect(deriveProgressState([task("Film", "Not Started"), task("Edit", "Not Started")])).toBe("Not Started");
  });
  it("film in progress -> In Production", () => {
    expect(deriveProgressState([task("Film", "In Progress")])).toBe("In Production");
  });
  it("review in progress -> In Review (outranks production)", () => {
    expect(deriveProgressState([task("Edit", "Complete"), task("Review", "In Progress")])).toBe("In Review");
  });
  it("all complete (no publish) -> Ready to Publish", () => {
    expect(deriveProgressState([task("Edit", "Complete"), task("Review", "Complete")])).toBe("Ready to Publish");
  });
  it("publish complete -> Published (outranks all)", () => {
    expect(deriveProgressState([task("Edit", "Complete"), task("Publish", "Complete")])).toBe("Published");
  });
  it("only a draft in progress -> In Production (fallback for started work)", () => {
    expect(deriveProgressState([task("Draft", "In Progress")])).toBe("In Production");
  });
});

describe("computeUrgency", () => {
  it("overdue + incomplete -> Critical", () => {
    const e = entry({ publishDate: offset(-1) });
    expect(computeUrgency(e, [task("Edit", "In Progress")], NOW)).toBe("Critical");
  });
  it("publishes within 48h + incomplete -> Critical", () => {
    const e = entry({ publishDate: offset(1) });
    expect(computeUrgency(e, [task("Edit", "Not Started")], NOW)).toBe("Critical");
  });
  it("production date passed + not in production -> Critical", () => {
    const e = entry({ publishDate: offset(15), productionDate: offset(-1) });
    expect(computeUrgency(e, [task("Film", "Not Started")], NOW)).toBe("Critical");
  });
  it("publishes in 4 days + production incomplete -> At Risk", () => {
    const e = entry({ publishDate: offset(4) });
    expect(computeUrgency(e, [task("Film", "Complete"), task("Edit", "In Progress")], NOW)).toBe("At Risk");
  });
  it("no tasks, far out -> Needs Attention", () => {
    expect(computeUrgency(entry({ publishDate: offset(10) }), [], NOW)).toBe("Needs Attention");
  });
  it("all tasks not started, far out -> Needs Attention", () => {
    const e = entry({ publishDate: offset(10) });
    expect(computeUrgency(e, [task("Film", "Not Started")], NOW)).toBe("Needs Attention");
  });
  it("all complete -> On Track even if soon", () => {
    const e = entry({ publishDate: offset(1) });
    expect(computeUrgency(e, [task("Edit", "Complete"), task("Review", "Complete")], NOW)).toBe("On Track");
  });
  it("published -> On Track even if overdue", () => {
    const e = entry({ publishDate: offset(-5) });
    expect(computeUrgency(e, [task("Publish", "Complete")], NOW)).toBe("On Track");
  });
  it("locked override is authoritative", () => {
    const e = entry({ publishDate: offset(-5), overrideLockedByUser: true, urgencyOverride: "On Track" });
    expect(computeUrgency(e, [task("Edit", "Not Started")], NOW)).toBe("On Track");
  });
  it("mid-production, far publish -> On Track", () => {
    const e = entry({ publishDate: offset(20) });
    expect(computeUrgency(e, [task("Film", "Complete"), task("Edit", "In Progress")], NOW)).toBe("On Track");
  });
});

describe("detectBadgeMismatch", () => {
  it("flags stored badge that disagrees with tasks", () => {
    const e = entry({ progressState: "Not Started" });
    expect(detectBadgeMismatch(e, [task("Film", "In Progress")])).toBe(true);
  });
  it("no mismatch when in sync", () => {
    const e = entry({ progressState: "In Production" });
    expect(detectBadgeMismatch(e, [task("Film", "In Progress")])).toBe(false);
  });
});

describe("sortByUrgency", () => {
  it("orders Critical -> At Risk -> Needs Attention -> On Track, tie-break by publish date", () => {
    const mk = (rank: ContentEntry["urgencyRank"], pub: string, id: string) =>
      ({ id, urgencyRank: rank, publishDate: pub }) as ContentEntry;
    const input = [
      mk("On Track", "2026-01-01", "a"),
      mk("Critical", "2026-02-02", "b"),
      mk("Needs Attention", "2026-01-05", "c"),
      mk("Critical", "2026-01-01", "d"),
      mk("At Risk", "2026-03-01", "e"),
    ];
    expect(sortByUrgency(input).map((x) => x.id)).toEqual(["d", "b", "e", "c", "a"]);
  });
  it("does not mutate input", () => {
    const input = [{ id: "a", urgencyRank: "On Track", publishDate: "2026-01-01" }] as ContentEntry[];
    const copy = [...input];
    sortByUrgency(input);
    expect(input).toEqual(copy);
  });
});
