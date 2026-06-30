// Core domain types for the content calendar.
// `user_id` columns are omitted in this Phase 1 mock (single local user);
// they are added in Phase 3 with Supabase Auth + RLS.

export type ProgressState =
  | "Not Started"
  | "In Production"
  | "In Review"
  | "Ready to Publish"
  | "Published";

export type UrgencyRank = "Critical" | "At Risk" | "Needs Attention" | "On Track";

export type TaskType = "Draft" | "Film" | "Edit" | "Review" | "Upload" | "Publish";

export type TaskStatus = "Not Started" | "In Progress" | "Complete";

// Platforms are data-driven (configurable in Settings), not a fixed enum.
export interface PlatformConfig {
  id: string; // stable key, e.g. "youtube"
  name: string; // display name
  iconKey: string; // maps to an icon in lib/platforms
  isFirstClass: boolean;
  order: number;
}

export interface ContentEntry {
  id: string;
  projectId?: string;
  title: string;
  platformId: string;
  publishDate: string; // ISO date (yyyy-mm-dd)
  productionDate?: string; // optional ISO date
  progressState: ProgressState;
  urgencyRank: UrgencyRank;
  urgencyOverride?: UrgencyRank;
  overrideLockedByUser: boolean;
  isSponsored: boolean;
  sponsorBrand?: string;
  sponsorNotes?: string;
  notes?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  contentId?: string;
  projectId?: string;
  projectInherited: boolean;
  type: TaskType;
  status: TaskStatus;
  dueDate?: string;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export type ViewMode = "board" | "calendar" | "spreadsheet" | "sponsorships";
export type CalendarDateMode = "publish" | "production" | "both";
export type OverrideDecision = "ask" | "allow" | "keep";
export type Theme = "viridian" | "espresso";

export type FieldKey =
  | "platform"
  | "countdown"
  | "badge"
  | "urgency"
  | "project"
  | "tasks"
  | "notes"
  | "publishDate";

export interface UserPreferences {
  visibleFields: Record<FieldKey, boolean>;
  defaultView: ViewMode;
  calendarDateMode: CalendarDateMode;
  theme: Theme;
  skipProgressAudit: boolean;
  skipOverrideCheck: boolean;
  defaultOverrideDecision: OverrideDecision;
}

export const PROGRESS_STATES: ProgressState[] = [
  "Not Started",
  "In Production",
  "In Review",
  "Ready to Publish",
  "Published",
];

export const URGENCY_RANKS: UrgencyRank[] = [
  "Critical",
  "At Risk",
  "Needs Attention",
  "On Track",
];

export const TASK_TYPES: TaskType[] = [
  "Draft",
  "Film",
  "Edit",
  "Review",
  "Upload",
  "Publish",
];

export const TASK_STATUSES: TaskStatus[] = [
  "Not Started",
  "In Progress",
  "Complete",
];

export const FIELD_LABELS: Record<FieldKey, string> = {
  platform: "Platform",
  countdown: "Countdown",
  badge: "Progress badge",
  urgency: "Urgency rank",
  project: "Project tag",
  tasks: "Linked tasks",
  notes: "Notes preview",
  publishDate: "Publish date",
};
