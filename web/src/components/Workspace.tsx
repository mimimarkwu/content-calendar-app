"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppStore, useHydrated } from "@/lib/store";
import { sortByUrgency } from "@/lib/logic";
import type { ContentEntry, FieldKey, ViewMode } from "@/lib/types";
import { Board } from "./Board";
import { CalendarView } from "./CalendarView";
import { SpreadsheetView } from "./SpreadsheetView";
import { SponsorshipsView } from "./SponsorshipsView";
import { CustomizeView } from "./CustomizeView";
import { EMPTY_FILTERS, FilterBar, type Filters } from "./FilterBar";
import { ContentFormModal, OverrideModal, QuickOrganizeModal, TaskFormModal } from "./modals";
import { BoltIcon } from "./ui";

const VIEWS: { id: ViewMode; label: string }[] = [
  { id: "board", label: "Board" },
  { id: "calendar", label: "Calendar" },
  { id: "spreadsheet", label: "Spreadsheet" },
  { id: "sponsorships", label: "Sponsorships" },
];

const HEAD: Record<ViewMode, { kicker: string; title: string }> = {
  board: { kicker: "Content Workflow", title: "The Production Desk" },
  calendar: { kicker: "Schedule", title: "Calendar" },
  spreadsheet: { kicker: "Overview · Ledger", title: "All Content" },
  sponsorships: { kicker: "Brand Deals · Archive", title: "Sponsorships" },
};

export function Workspace() {
  const hydrated = useHydrated();
  const entries = useAppStore((s) => s.entries);
  const tasks = useAppStore((s) => s.tasks);
  const projects = useAppStore((s) => s.projects);
  const platforms = useAppStore((s) => s.platforms);
  const prefs = useAppStore((s) => s.preferences);
  const cycleTaskStatus = useAppStore((s) => s.cycleTaskStatus);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const refreshUrgency = useAppStore((s) => s.refreshUrgency);

  // Recompute urgency on load so ranks reflect today (badges/mismatch untouched).
  useEffect(() => {
    if (hydrated) refreshUrgency();
  }, [hydrated, refreshUrgency]);

  const [view, setView] = useState<ViewMode>(prefs.defaultView);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);

  const [editing, setEditing] = useState<ContentEntry | "new" | null>(null);
  const [overrideEntry, setOverrideEntry] = useState<ContentEntry | null>(null);
  const [addTaskEntry, setAddTaskEntry] = useState<ContentEntry | null>(null);
  const [quickOpen, setQuickOpen] = useState(false);

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (filters.search && !e.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
      if (filters.platformId && e.platformId !== filters.platformId) return false;
      if (filters.progress && e.progressState !== filters.progress) return false;
      if (filters.projectId === "none" && e.projectId) return false;
      if (filters.projectId && filters.projectId !== "none" && e.projectId !== filters.projectId) return false;
      if (filters.sponsoredOnly && !e.isSponsored) return false;
      return true;
    });
  }, [entries, filters]);

  const sorted = useMemo(() => sortByUrgency(filtered), [filtered]);
  const counts = useMemo(() => {
    const c = { Critical: 0, "At Risk": 0 } as Record<string, number>;
    entries.forEach((e) => { c[e.urgencyRank] = (c[e.urgencyRank] ?? 0) + 1; });
    return c;
  }, [entries]);

  const setField = (k: FieldKey, v: boolean) =>
    updatePreferences({ visibleFields: { ...prefs.visibleFields, [k]: v } });

  const head = HEAD[view];

  if (!hydrated) {
    return <main className="app-main"><div className="editorial-head"><div className="kicker">Loading…</div></div></main>;
  }

  return (
    <main className="app-main">
      <div className="editorial-head">
        <div className="kicker">{head.kicker}</div>
        <h1>{head.title}</h1>
        <div className="lede">
          {entries.length} entries · {counts.Critical || 0} critical · {counts["At Risk"] || 0} at risk
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 16 }}>
        <div className="view-switcher">
          {VIEWS.map((v) => (
            <button key={v.id} className={`view-tab ${view === v.id ? "active" : ""}`} onClick={() => { setView(v.id); updatePreferences({ defaultView: v.id }); }}>
              {v.label}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setEditing("new")}>+ New Content</button>
      </div>

      <div className="toolbar">
        <button className="btn btn-primary" onClick={() => setQuickOpen(true)}><BoltIcon /> Quick Organize</button>
        {view === "board" && <CustomizeView fields={prefs.visibleFields} onChange={setField} />}
        <div className="grow" />
      </div>

      {view !== "sponsorships" && (
        <div style={{ marginBottom: 22 }}>
          <FilterBar filters={filters} setFilters={setFilters} platforms={platforms} projects={projects} />
        </div>
      )}

      {view === "board" && (
        <Board
          entries={sorted}
          tasks={tasks}
          projects={projects}
          platforms={platforms}
          fields={prefs.visibleFields}
          onEdit={setEditing}
          onOverride={setOverrideEntry}
          onCycleTask={cycleTaskStatus}
          onAddTask={setAddTaskEntry}
        />
      )}
      {view === "calendar" && (
        <CalendarView
          entries={filtered}
          platforms={platforms}
          dateMode={prefs.calendarDateMode}
          setDateMode={(m) => updatePreferences({ calendarDateMode: m })}
          onEdit={setEditing}
        />
      )}
      {view === "spreadsheet" && (
        <SpreadsheetView entries={sorted} projects={projects} platforms={platforms} onEdit={setEditing} />
      )}
      {view === "sponsorships" && (
        <SponsorshipsView entries={entries} projects={projects} platforms={platforms} onEdit={setEditing} />
      )}

      {editing && (
        <ContentFormModal entry={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />
      )}
      {overrideEntry && <OverrideModal entry={overrideEntry} onClose={() => setOverrideEntry(null)} />}
      {addTaskEntry && <TaskFormModal contentId={addTaskEntry.id} onClose={() => setAddTaskEntry(null)} />}
      {quickOpen && <QuickOrganizeModal onClose={() => setQuickOpen(false)} />}
    </main>
  );
}
