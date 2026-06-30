"use client";

import { PROGRESS_STATES } from "@/lib/types";
import type { PlatformConfig, Project } from "@/lib/types";
import { firstClass, others } from "@/lib/platforms";
import { SearchIcon } from "./ui";

export interface Filters {
  search: string;
  platformId: string; // "" = all
  progress: string; // "" = all
  projectId: string; // "" = all, "none" = ungrouped
  sponsoredOnly: boolean;
}

export const EMPTY_FILTERS: Filters = {
  search: "",
  platformId: "",
  progress: "",
  projectId: "",
  sponsoredOnly: false,
};

export function hasActiveFilters(f: Filters): boolean {
  return (
    f.search !== "" ||
    f.platformId !== "" ||
    f.progress !== "" ||
    f.projectId !== "" ||
    f.sponsoredOnly
  );
}

export function FilterBar({
  filters,
  setFilters,
  platforms,
  projects,
}: {
  filters: Filters;
  setFilters: (f: Filters) => void;
  platforms: PlatformConfig[];
  projects: Project[];
}) {
  const set = (patch: Partial<Filters>) => setFilters({ ...filters, ...patch });
  const fc = firstClass(platforms);
  const ot = others(platforms);

  return (
    <div className="filterbar">
      <div className="search">
        <SearchIcon />
        <input
          placeholder="Search by title…"
          value={filters.search}
          onChange={(e) => set({ search: e.target.value })}
        />
      </div>

      <select className="select" style={{ width: "auto" }} value={filters.platformId} onChange={(e) => set({ platformId: e.target.value })}>
        <option value="">Platform · All</option>
        {fc.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
        {ot.length > 0 && (
          <optgroup label="Others">
            {ot.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </optgroup>
        )}
      </select>

      <select className="select" style={{ width: "auto" }} value={filters.progress} onChange={(e) => set({ progress: e.target.value })}>
        <option value="">Progress · All</option>
        {PROGRESS_STATES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      <select className="select" style={{ width: "auto" }} value={filters.projectId} onChange={(e) => set({ projectId: e.target.value })}>
        <option value="">Project · All</option>
        <option value="none">Ungrouped</option>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>

      <button
        className={`chip-select ${filters.sponsoredOnly ? "active" : ""}`}
        onClick={() => set({ sponsoredOnly: !filters.sponsoredOnly })}
      >
        $ Sponsored
      </button>

      {hasActiveFilters(filters) && (
        <button className="btn btn-ghost btn-sm" onClick={() => setFilters(EMPTY_FILTERS)}>
          Clear ✕
        </button>
      )}
    </div>
  );
}
