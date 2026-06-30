// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest";
import { useAppStore } from "@/lib/store";
import { detectBadgeMismatch } from "@/lib/logic";

const S = () => useAppStore.getState();
const byTitle = (t: string) => S().entries.find((e) => e.title.includes(t))!;
const futureISO = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-CA");
};

beforeEach(() => {
  S().resetDemo();
});

describe("seed integrity", () => {
  it("has the expected entries and urgency ranks", () => {
    expect(S().entries.length).toBe(10);
    expect(byTitle("Summer Q&A").urgencyRank).toBe("Critical");
    expect(byTitle("Gear review").urgencyRank).toBe("Critical");
    expect(byTitle("Behind the scenes").urgencyRank).toBe("At Risk");
    expect(byTitle("Newsletter teaser").urgencyRank).toBe("Needs Attention");
    expect(byTitle("Tutorial").urgencyRank).toBe("On Track");
    expect(byTitle("Monthly recap").urgencyRank).toBe("On Track");
  });
  it("seeds a deliberate badge/task mismatch on Summer Q&A", () => {
    const e = byTitle("Summer Q&A");
    expect(detectBadgeMismatch(e, S().tasks.filter((t) => t.contentId === e.id))).toBe(true);
  });
});

describe("task editing recomputes", () => {
  it("cycling a task updates progress + urgency live", () => {
    const e = byTitle("Newsletter teaser"); // no tasks -> Needs Attention
    S().addTask({ contentId: e.id, type: "Film", status: "Not Started" });
    S().updateEntry(e.id, { publishDate: futureISO(20) });
    const film = S().tasks.find((t) => t.contentId === e.id)!;
    S().cycleTaskStatus(film.id); // -> In Progress
    const after = S().entries.find((x) => x.id === e.id)!;
    expect(after.progressState).toBe("In Production");
  });
});

describe("urgency override", () => {
  it("locked override survives a later recompute", () => {
    const e = byTitle("Behind the scenes");
    S().setUrgencyOverride(e.id, "On Track", true);
    const film = S().tasks.find((t) => t.contentId === e.id)!;
    S().cycleTaskStatus(film.id);
    expect(S().entries.find((x) => x.id === e.id)!.urgencyRank).toBe("On Track");
  });
  it("'let AI override' applies the rank immediately", () => {
    const e = byTitle("Tutorial");
    S().setUrgencyOverride(e.id, "Critical", false);
    expect(S().entries.find((x) => x.id === e.id)!.urgencyRank).toBe("Critical");
  });
  it("clearOverride recomputes from the engine", () => {
    const e = byTitle("Tutorial"); // seeded locked On Track
    S().clearOverride(e.id);
    const after = S().entries.find((x) => x.id === e.id)!;
    expect(after.overrideLockedByUser).toBe(false);
    expect(after.urgencyRank).toBe("On Track"); // ready-to-publish stays on track
  });
});

describe("projects", () => {
  it("deleting a project unlinks it from entries and tasks", () => {
    const proj = S().projects.find((p) => p.name === "Channel A")!;
    S().deleteProject(proj.id);
    expect(S().projects.find((p) => p.id === proj.id)).toBeUndefined();
    expect(S().entries.some((e) => e.projectId === proj.id)).toBe(false);
    expect(S().tasks.some((t) => t.projectId === proj.id)).toBe(false);
  });
});

describe("platforms", () => {
  it("toggles first-class", () => {
    S().togglePlatformFirstClass("linkedin");
    expect(S().platforms.find((p) => p.id === "linkedin")!.isFirstClass).toBe(true);
  });
  it("reorders priority", () => {
    const ig = S().platforms.find((p) => p.id === "instagram")!.order;
    const yt = S().platforms.find((p) => p.id === "youtube")!.order;
    S().movePlatform("instagram", -1);
    expect(S().platforms.find((p) => p.id === "instagram")!.order).toBe(yt);
    expect(S().platforms.find((p) => p.id === "youtube")!.order).toBe(ig);
  });
});

describe("quick organize", () => {
  it("runOrganize syncs badges away from mismatch", () => {
    const before = byTitle("Summer Q&A");
    expect(before.progressState).toBe("Not Started");
    S().runOrganize();
    const after = byTitle("Summer Q&A");
    expect(after.progressState).toBe("In Production");
    expect(detectBadgeMismatch(after, S().tasks.filter((t) => t.contentId === after.id))).toBe(false);
  });
});

describe("addEntry", () => {
  it("computes urgency for a new no-task far-out entry", () => {
    const id = S().addEntry({ title: "QA New", platformId: "youtube", publishDate: futureISO(15), isSponsored: false });
    expect(S().entries.find((e) => e.id === id)!.urgencyRank).toBe("Needs Attention");
  });
});
