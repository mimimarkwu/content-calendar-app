"use client";

import { useMemo, useState } from "react";
import type { ContentEntry, PlatformConfig, Project } from "@/lib/types";
import { getPlatform } from "@/lib/platforms";
import { urgencyClass, urgencyLabel } from "@/lib/logic";
import { dateFrac } from "@/lib/util";
import { ProgressBadge } from "./ui";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function SponsorshipsView({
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
  const [search, setSearch] = useState("");

  const groups = useMemo(() => {
    const sponsored = entries.filter(
      (e) =>
        e.isSponsored &&
        (e.sponsorBrand ?? "").toLowerCase().includes(search.toLowerCase()),
    );
    const map = new Map<string, ContentEntry[]>();
    for (const e of sponsored) {
      const brand = e.sponsorBrand || "Unnamed";
      (map.get(brand) ?? map.set(brand, []).get(brand)!).push(e);
    }
    const arr = Array.from(map.entries()).map(([brand, items]) => ({
      brand,
      items: [...items].sort((a, b) => b.publishDate.localeCompare(a.publishDate)),
    }));
    arr.sort((a, b) => b.items[0].publishDate.localeCompare(a.items[0].publishDate));
    return arr;
  }, [entries, search]);

  const totalPlacements = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <div className="filterbar" style={{ marginBottom: 26 }}>
        <div className="search">
          🔍
          <input placeholder="Search by brand…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <span className="muted small">{groups.length} brands · {totalPlacements} placements</span>
      </div>

      {groups.length === 0 && <div className="empty">No sponsored content yet.</div>}

      <div className="stagger">
        {groups.map((g) => {
          const last = g.items[0].publishDate;
          const [y, m] = last.split("-");
          return (
            <section key={g.brand} className="spon-group">
              <div className="spon-brandhead">
                <h2>{g.brand}</h2>
                <span className="count">
                  {g.items.length} placement{g.items.length === 1 ? "" : "s"} · last {MONTHS[Number(m) - 1]} {y}
                </span>
              </div>
              {g.items.map((e) => {
                const frac = dateFrac(e.publishDate);
                const p = getPlatform(platforms, e.platformId);
                const proj = projects.find((pr) => pr.id === e.projectId)?.name ?? "Ungrouped";
                return (
                  <div key={e.id} className="spon-row">
                    <div>
                      <button className="s-title" style={{ background: "none", border: "none", color: "inherit", font: "inherit", cursor: "pointer", textAlign: "left", fontWeight: "var(--fw-med)" }} onClick={() => onEdit(e)}>
                        {e.title}
                      </button>
                      <div className="s-meta">
                        {p?.name} · {proj}{e.sponsorNotes ? ` · ${e.sponsorNotes}` : ""}
                      </div>
                    </div>
                    <ProgressBadge state={e.progressState} />
                    <span className={`urgency ${urgencyClass(e.urgencyRank)}`}>{urgencyLabel(e.urgencyRank)}</span>
                    <span className="datefrac" style={{ fontSize: 30 }}>{frac.day}<span className="den">{frac.den}</span></span>
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
    </>
  );
}
