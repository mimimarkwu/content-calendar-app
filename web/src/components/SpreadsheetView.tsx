"use client";

import { useMemo, useState } from "react";
import type { ContentEntry, PlatformConfig, Project } from "@/lib/types";
import { PROGRESS_STATES, URGENCY_RANKS } from "@/lib/types";
import { getPlatform } from "@/lib/platforms";
import { urgencyClass, urgencyLabel } from "@/lib/logic";
import { daysUntil, shortDate } from "@/lib/util";
import { PlatformIcon } from "./PlatformIcon";
import { ProgressBadge } from "./ui";

type Key = "title" | "platform" | "project" | "publish" | "production" | "progress" | "urgency" | "sponsor";

export function SpreadsheetView({
  entries,
  projects,
  platforms,
  onEdit,
}: {
  entries: ContentEntry[];
  projects: Project[];
  platforms: PlatformConfig[];
  onEdit: (e: ContentEntry) => void;
}) {
  const [key, setKey] = useState<Key>("publish");
  const [dir, setDir] = useState<1 | -1>(1);

  const projName = (id?: string) => projects.find((p) => p.id === id)?.name ?? "Ungrouped";
  const platName = (id: string) => getPlatform(platforms, id)?.name ?? id;

  const sorted = useMemo(() => {
    const val = (e: ContentEntry): string | number => {
      switch (key) {
        case "title": return e.title.toLowerCase();
        case "platform": return platName(e.platformId).toLowerCase();
        case "project": return projName(e.projectId).toLowerCase();
        case "publish": return e.publishDate;
        case "production": return e.productionDate ?? "9999";
        case "progress": return PROGRESS_STATES.indexOf(e.progressState);
        case "urgency": return URGENCY_RANKS.indexOf(e.urgencyRank);
        case "sponsor": return (e.sponsorBrand ?? "").toLowerCase();
      }
    };
    return [...entries].sort((a, b) => {
      const va = val(a), vb = val(b);
      if (typeof va === "number" && typeof vb === "number") return (va - vb) * dir;
      return String(va).localeCompare(String(vb)) * dir;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries, key, dir, projects, platforms]);

  function sort(k: Key) {
    if (k === key) setDir((d) => (d === 1 ? -1 : 1));
    else { setKey(k); setDir(1); }
  }
  const arrow = (k: Key) => (k === key ? <span className="sort">{dir === 1 ? "↑" : "↓"}</span> : null);

  const cols: [Key, string][] = [
    ["title", "Title"], ["platform", "Platform"], ["project", "Project"],
    ["publish", "Publish"], ["production", "Production"], ["progress", "Progress"],
    ["urgency", "Urgency"], ["sponsor", "Sponsor"],
  ];

  if (entries.length === 0) return <div className="empty">No content matches your filters.</div>;

  return (
    <div className="sheet-wrap">
      <table className="sheet">
        <thead>
          <tr>{cols.map(([k, label]) => <th key={k} onClick={() => sort(k)}>{label} {arrow(k)}</th>)}</tr>
        </thead>
        <tbody>
          {sorted.map((e) => {
            const overdue = e.progressState !== "Published" && daysUntil(e.publishDate) < 0;
            const p = getPlatform(platforms, e.platformId);
            return (
              <tr key={e.id}>
                <td className="t-title">
                  <button style={{ background: "none", border: "none", color: "inherit", font: "inherit", cursor: "pointer", textAlign: "left", fontWeight: "var(--fw-med)" }} onClick={() => onEdit(e)}>
                    {e.title}
                  </button>
                </td>
                <td>
                  <span className="platform">{p && <PlatformIcon iconKey={p.iconKey} />} {platName(e.platformId)}</span>
                </td>
                <td className="mono">{projName(e.projectId)}</td>
                <td className={`mono ${overdue ? "overdue" : ""}`}>{shortDate(e.publishDate)}</td>
                <td className="mono">{shortDate(e.productionDate)}</td>
                <td><ProgressBadge state={e.progressState} /></td>
                <td><span className={`urgency ${urgencyClass(e.urgencyRank)}`}>{urgencyLabel(e.urgencyRank)}</span></td>
                <td className="mono">{e.isSponsored ? <span className="tag sponsor">$ {e.sponsorBrand}</span> : "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
