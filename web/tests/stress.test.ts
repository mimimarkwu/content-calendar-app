import { describe, it, expect } from "vitest";
import { computeUrgency, deriveProgressState, sortByUrgency } from "@/lib/logic";
import { formatCountdown } from "@/lib/util";
import type { ContentEntry, Task, TaskStatus, TaskType, UrgencyRank } from "@/lib/types";

const TYPES: TaskType[] = ["Draft", "Film", "Edit", "Review", "Upload", "Publish"];
const STATUSES: TaskStatus[] = ["Not Started", "In Progress", "Complete"];
const RANKS: UrgencyRank[] = ["Critical", "At Risk", "Needs Attention", "On Track"];

// deterministic pseudo-random
let seed = 1234567;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];

function isoOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-CA");
}

function makeDataset(n: number) {
  const entries: ContentEntry[] = [];
  const tasks: Task[] = [];
  for (let i = 0; i < n; i++) {
    const id = `e${i}`;
    const taskCount = Math.floor(rnd() * 5);
    const linked: Task[] = [];
    for (let j = 0; j < taskCount; j++) {
      const t: Task = {
        id: `${id}-t${j}`, contentId: id, projectInherited: false,
        type: pick(TYPES), status: pick(STATUSES), createdAt: "",
      };
      linked.push(t);
      tasks.push(t);
    }
    const e: ContentEntry = {
      id, title: `Entry ${i}`, platformId: "youtube",
      publishDate: isoOffset(Math.floor(rnd() * 60) - 20),
      productionDate: rnd() > 0.5 ? isoOffset(Math.floor(rnd() * 30) - 15) : undefined,
      progressState: deriveProgressState(linked),
      urgencyRank: "On Track", overrideLockedByUser: false, isSponsored: rnd() > 0.7,
      createdAt: "",
    };
    e.urgencyRank = computeUrgency(e, linked);
    entries.push(e);
  }
  return { entries, tasks };
}

describe("stress: large dataset", () => {
  it("computes and sorts 5000 entries quickly with valid output", () => {
    const N = 5000;
    const t0 = performance.now();
    const { entries, tasks } = makeDataset(N);

    // every entry got a valid rank/progress
    for (const e of entries) {
      expect(RANKS).toContain(e.urgencyRank);
      const linked = tasks.filter((t) => t.contentId === e.id);
      expect(deriveProgressState(linked)).toBe(e.progressState);
      // countdown never throws and returns a string
      expect(typeof formatCountdown(e.publishDate).text).toBe("string");
    }

    const sorted = sortByUrgency(entries);
    expect(sorted.length).toBe(N);

    // sorted is non-decreasing by rank order
    const orderIndex: Record<UrgencyRank, number> = { Critical: 0, "At Risk": 1, "Needs Attention": 2, "On Track": 3 };
    for (let i = 1; i < sorted.length; i++) {
      expect(orderIndex[sorted[i].urgencyRank]).toBeGreaterThanOrEqual(orderIndex[sorted[i - 1].urgencyRank]);
    }
    const ms = performance.now() - t0;
    // generous bound; the engine is O(n * tasks)
    expect(ms).toBeLessThan(3000);
  });

  it("handles pathological inputs without throwing", () => {
    const e: ContentEntry = {
      id: "x", title: "", platformId: "nonexistent", publishDate: "",
      progressState: "Not Started", urgencyRank: "On Track",
      overrideLockedByUser: false, isSponsored: false, createdAt: "",
    };
    expect(() => computeUrgency(e, [])).not.toThrow();
    expect(() => deriveProgressState([])).not.toThrow();
    expect(() => sortByUrgency([])).not.toThrow();
    expect(formatCountdown("").text).toBeTypeOf("string");
  });
});
