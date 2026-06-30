"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useEffect, useState } from "react";
import { computeUrgency, deriveProgressState } from "./logic";
import { DEFAULT_PLATFORMS } from "./platforms";
import { buildSeed } from "./seed";
import type {
  ContentEntry,
  PlatformConfig,
  Project,
  Task,
  TaskStatus,
  UrgencyRank,
  UserPreferences,
} from "./types";
import { uid } from "./util";

const TASK_CYCLE: TaskStatus[] = ["Not Started", "In Progress", "Complete"];

const DEFAULT_PREFERENCES: UserPreferences = {
  visibleFields: {
    platform: true,
    countdown: true,
    badge: true,
    urgency: true,
    project: true,
    tasks: true,
    notes: false,
    publishDate: true,
  },
  defaultView: "board",
  calendarDateMode: "both",
  theme: "viridian",
  skipProgressAudit: false,
  skipOverrideCheck: false,
  defaultOverrideDecision: "ask",
};

interface AppState {
  entries: ContentEntry[];
  tasks: Task[];
  projects: Project[];
  platforms: PlatformConfig[];
  preferences: UserPreferences;

  // content
  addEntry: (e: Omit<ContentEntry, "id" | "createdAt" | "progressState" | "urgencyRank" | "overrideLockedByUser" | "urgencyOverride">) => string;
  updateEntry: (id: string, patch: Partial<ContentEntry>) => void;
  deleteEntry: (id: string) => void;

  // tasks
  addTask: (t: Omit<Task, "id" | "createdAt" | "projectInherited">) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  cycleTaskStatus: (id: string) => void;
  deleteTask: (id: string) => void;

  // projects
  addProject: (name: string, color: string) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  // urgency override
  setUrgencyOverride: (entryId: string, rank: UrgencyRank, lock: boolean) => void;
  clearOverride: (entryId: string) => void;

  // platforms
  togglePlatformFirstClass: (id: string) => void;
  movePlatform: (id: string, dir: -1 | 1) => void;

  // preferences
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  setTheme: (theme: UserPreferences["theme"]) => void;

  // quick organize
  runOrganize: () => void;
  refreshUrgency: () => void;

  resetDemo: () => void;
}

function recompute(entry: ContentEntry, allTasks: Task[]): ContentEntry {
  const linked = allTasks.filter((t) => t.contentId === entry.id);
  const progressState = deriveProgressState(linked);
  const withProgress = { ...entry, progressState };
  const urgencyRank = computeUrgency(withProgress, linked);
  return { ...withProgress, urgencyRank };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...buildSeed(),
      platforms: DEFAULT_PLATFORMS,
      preferences: DEFAULT_PREFERENCES,

      addEntry: (e) => {
        const id = uid();
        const entry: ContentEntry = {
          ...e,
          id,
          progressState: "Not Started",
          urgencyRank: "Needs Attention",
          overrideLockedByUser: false,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ entries: [...s.entries, recompute(entry, s.tasks)] }));
        return id;
      },

      updateEntry: (id, patch) =>
        set((s) => ({
          entries: s.entries.map((e) =>
            e.id === id ? recompute({ ...e, ...patch }, s.tasks) : e,
          ),
        })),

      deleteEntry: (id) =>
        set((s) => ({
          entries: s.entries.filter((e) => e.id !== id),
          tasks: s.tasks.filter((t) => t.contentId !== id),
        })),

      addTask: (t) => {
        const parent = t.contentId
          ? get().entries.find((e) => e.id === t.contentId)
          : undefined;
        const task: Task = {
          ...t,
          id: uid(),
          projectInherited: !!parent?.projectId && !t.projectId,
          projectId: t.projectId ?? parent?.projectId,
          createdAt: new Date().toISOString(),
        };
        set((s) => {
          const tasks = [...s.tasks, task];
          return {
            tasks,
            entries: s.entries.map((e) =>
              e.id === task.contentId ? recompute(e, tasks) : e,
            ),
          };
        });
      },

      updateTask: (id, patch) =>
        set((s) => {
          const tasks = s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t));
          const changed = tasks.find((t) => t.id === id);
          return {
            tasks,
            entries: s.entries.map((e) =>
              e.id === changed?.contentId ? recompute(e, tasks) : e,
            ),
          };
        }),

      cycleTaskStatus: (id) =>
        set((s) => {
          const tasks = s.tasks.map((t) =>
            t.id === id
              ? { ...t, status: TASK_CYCLE[(TASK_CYCLE.indexOf(t.status) + 1) % 3] }
              : t,
          );
          const changed = tasks.find((t) => t.id === id);
          return {
            tasks,
            entries: s.entries.map((e) =>
              e.id === changed?.contentId ? recompute(e, tasks) : e,
            ),
          };
        }),

      deleteTask: (id) =>
        set((s) => {
          const removed = s.tasks.find((t) => t.id === id);
          const tasks = s.tasks.filter((t) => t.id !== id);
          return {
            tasks,
            entries: s.entries.map((e) =>
              e.id === removed?.contentId ? recompute(e, tasks) : e,
            ),
          };
        }),

      addProject: (name, color) =>
        set((s) => ({
          projects: [
            ...s.projects,
            { id: uid(), name, color, createdAt: new Date().toISOString() },
          ],
        })),

      updateProject: (id, patch) =>
        set((s) => ({
          projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),

      deleteProject: (id) =>
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== id),
          entries: s.entries.map((e) =>
            e.projectId === id ? { ...e, projectId: undefined } : e,
          ),
          tasks: s.tasks.map((t) =>
            t.projectId === id ? { ...t, projectId: undefined, projectInherited: false } : t,
          ),
        })),

      setUrgencyOverride: (entryId, rank, lock) =>
        // Apply the chosen rank now. When locked it stays (computeUrgency honors it);
        // when unlocked the engine may recompute it on the next organize/edit.
        set((s) => ({
          entries: s.entries.map((e) =>
            e.id === entryId
              ? { ...e, urgencyOverride: rank, overrideLockedByUser: lock, urgencyRank: rank }
              : e,
          ),
        })),

      clearOverride: (entryId) =>
        set((s) => ({
          entries: s.entries.map((e) =>
            e.id === entryId
              ? recompute(
                  { ...e, urgencyOverride: undefined, overrideLockedByUser: false },
                  s.tasks,
                )
              : e,
          ),
        })),

      togglePlatformFirstClass: (id) =>
        set((s) => ({
          platforms: s.platforms.map((p) =>
            p.id === id ? { ...p, isFirstClass: !p.isFirstClass } : p,
          ),
        })),

      movePlatform: (id, dir) =>
        set((s) => {
          const sorted = [...s.platforms].sort((a, b) => a.order - b.order);
          const idx = sorted.findIndex((p) => p.id === id);
          const swap = idx + dir;
          if (idx < 0 || swap < 0 || swap >= sorted.length) return {};
          const a = sorted[idx];
          const b = sorted[swap];
          return {
            platforms: s.platforms.map((p) => {
              if (p.id === a.id) return { ...p, order: b.order };
              if (p.id === b.id) return { ...p, order: a.order };
              return p;
            }),
          };
        }),

      updatePreferences: (patch) =>
        set((s) => ({ preferences: { ...s.preferences, ...patch } })),

      setTheme: (theme) =>
        set((s) => ({ preferences: { ...s.preferences, theme } })),

      runOrganize: () =>
        set((s) => ({ entries: s.entries.map((e) => recompute(e, s.tasks)) })),

      // Recompute urgency only (keeps stored badges, so it won't erase a
      // badge/task mismatch). Used on app load so ranks reflect the current day.
      refreshUrgency: () =>
        set((s) => ({
          entries: s.entries.map((e) => ({
            ...e,
            urgencyRank: computeUrgency(
              e,
              s.tasks.filter((t) => t.contentId === e.id),
            ),
          })),
        })),

      resetDemo: () =>
        set(() => ({
          ...buildSeed(),
          platforms: DEFAULT_PLATFORMS,
          preferences: DEFAULT_PREFERENCES,
        })),
    }),
    {
      name: "content-calendar-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        entries: s.entries,
        tasks: s.tasks,
        projects: s.projects,
        platforms: s.platforms,
        preferences: s.preferences,
      }),
    },
  ),
);

/** Render-gate hook: false during SSR and the first client render. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

export function tasksFor(tasks: Task[], contentId: string): Task[] {
  return tasks.filter((t) => t.contentId === contentId);
}
