// Deterministic, client-side engine: progress derivation, urgency ranking,
// badge/task audit, and sorting. Pure functions — identical input + clock
// always yields identical output (unit-testable, no AI/network).

import type {
  ContentEntry,
  ProgressState,
  Task,
  TaskType,
  UrgencyRank,
} from "./types";
import { daysUntil } from "./util";

const PRODUCTION_TYPES: TaskType[] = ["Film", "Edit", "Upload"];

/** Derive the production badge from linked task status. First match wins. */
export function deriveProgressState(tasks: Task[]): ProgressState {
  if (tasks.length === 0) return "Not Started";

  const has = (type: TaskType, statuses: Task["status"][]) =>
    tasks.some((t) => t.type === type && statuses.includes(t.status));

  if (has("Publish", ["Complete"])) return "Published";
  if (tasks.every((t) => t.status === "Complete")) return "Ready to Publish";
  if (has("Review", ["In Progress", "Complete"])) return "In Review";
  if (PRODUCTION_TYPES.some((tp) => has(tp, ["In Progress", "Complete"])))
    return "In Production";

  const anyStarted = tasks.some((t) => t.status !== "Not Started");
  return anyStarted ? "In Production" : "Not Started";
}

const BELOW_READY: ProgressState[] = ["Not Started", "In Production", "In Review"];

/** Compute urgency from publish date, optional production date, and task status. */
export function computeUrgency(
  entry: ContentEntry,
  tasks: Task[],
  now: Date = new Date(),
): UrgencyRank {
  // A locked manual override is authoritative.
  if (entry.overrideLockedByUser && entry.urgencyOverride) {
    return entry.urgencyOverride;
  }

  const derived = deriveProgressState(tasks);
  const allComplete =
    tasks.length > 0 && tasks.every((t) => t.status === "Complete");

  // Finished work is calm regardless of dates.
  if (derived === "Published" || allComplete) return "On Track";

  const d = daysUntil(entry.publishDate, now);
  const tasksIncomplete =
    tasks.length === 0 || tasks.some((t) => t.status !== "Complete");
  const productionStartedOrBeyond = !BELOW_READY.includes(derived)
    ? true
    : derived === "In Production" || derived === "In Review";
  const productionPassed = entry.productionDate
    ? daysUntil(entry.productionDate, now) < 0
    : false;

  if (
    d < 0 ||
    (d <= 2 && tasksIncomplete) ||
    (productionPassed && !productionStartedOrBeyond)
  ) {
    return "Critical";
  }

  const productionIncomplete = BELOW_READY.includes(derived);
  if (d >= 3 && d <= 5 && productionIncomplete) return "At Risk";

  if (tasks.length === 0 || tasks.every((t) => t.status === "Not Started")) {
    return "Needs Attention";
  }

  return "On Track";
}

/** True when the stored badge disagrees with the derived badge. */
export function detectBadgeMismatch(entry: ContentEntry, tasks: Task[]): boolean {
  return entry.progressState !== deriveProgressState(tasks);
}

const URGENCY_ORDER: Record<UrgencyRank, number> = {
  Critical: 0,
  "At Risk": 1,
  "Needs Attention": 2,
  "On Track": 3,
};

export function urgencyClass(rank: UrgencyRank): string {
  return {
    Critical: "critical",
    "At Risk": "atrisk",
    "Needs Attention": "attention",
    "On Track": "ontrack",
  }[rank];
}

export function urgencyLabel(rank: UrgencyRank): string {
  return rank === "Needs Attention" ? "Needs Attn" : rank;
}

export function progressClass(state: ProgressState): string {
  return {
    "Not Started": "b-notstarted",
    "In Production": "b-production",
    "In Review": "b-review",
    "Ready to Publish": "b-ready",
    Published: "b-published",
  }[state];
}

/** Sort entries by urgency: Critical -> At Risk -> Needs Attention -> On Track. */
export function sortByUrgency<T extends { urgencyRank: UrgencyRank; publishDate: string }>(
  entries: T[],
): T[] {
  return [...entries].sort((a, b) => {
    const u = URGENCY_ORDER[a.urgencyRank] - URGENCY_ORDER[b.urgencyRank];
    if (u !== 0) return u;
    return a.publishDate.localeCompare(b.publishDate);
  });
}
