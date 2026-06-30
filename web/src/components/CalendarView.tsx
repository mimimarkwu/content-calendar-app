"use client";

import { useMemo, useState } from "react";
import type { CalendarDateMode, ContentEntry, PlatformConfig } from "@/lib/types";
import { getPlatform } from "@/lib/platforms";
import { PlatformIcon } from "./PlatformIcon";

const U_CLASS: Record<string, string> = {
  Critical: "u-critical",
  "At Risk": "u-atrisk",
  "Needs Attention": "u-attention",
  "On Track": "u-ontrack",
};
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function iso(d: Date) {
  return d.toLocaleDateString("en-CA");
}

interface Ev {
  entry: ContentEntry;
  kind: "PUB" | "PROD";
  ghost: boolean;
}

export function CalendarView({
  entries,
  platforms,
  dateMode,
  setDateMode,
  onEdit,
}: {
  entries: ContentEntry[];
  platforms: PlatformConfig[];
  dateMode: CalendarDateMode;
  setDateMode: (m: CalendarDateMode) => void;
  onEdit: (e: ContentEntry) => void;
}) {
  const [offset, setOffset] = useState(0);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const today = iso(new Date());

  const view = useMemo(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth() + offset, 1);
  }, [offset]);
  const year = view.getFullYear();
  const month = view.getMonth();

  const cells = useMemo(() => {
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const out: { date: Date; dim: boolean }[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      out.push({ date: new Date(year, month, 1 - (firstWeekday - i)), dim: true });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      out.push({ date: new Date(year, month, day), dim: false });
    }
    while (out.length % 7 !== 0) {
      const last = out[out.length - 1].date;
      const d = new Date(last);
      d.setDate(d.getDate() + 1);
      out.push({ date: d, dim: true });
    }
    return out;
  }, [year, month]);

  const byDate = useMemo(() => {
    const map: Record<string, Ev[]> = {};
    const push = (date: string | undefined, ev: Ev) => {
      if (!date) return;
      (map[date] ??= []).push(ev);
    };
    for (const e of entries) {
      if (dateMode === "publish" || dateMode === "both") {
        push(e.publishDate, { entry: e, kind: "PUB", ghost: false });
      }
      if (dateMode === "production" || dateMode === "both") {
        push(e.productionDate, { entry: e, kind: "PROD", ghost: true });
      }
    }
    return map;
  }, [entries, dateMode]);

  const noProduction = useMemo(
    () => (dateMode !== "publish" ? entries.filter((e) => !e.productionDate) : []),
    [entries, dateMode],
  );

  return (
    <>
      <div className="cal-toolbar">
        <button className="btn btn-sm" onClick={() => setOffset((o) => o - 1)}>◀</button>
        <span className="cal-month">{MONTHS[month]} {year}</span>
        <button className="btn btn-sm" onClick={() => setOffset((o) => o + 1)}>▶</button>
        <button className="btn btn-sm btn-ghost" onClick={() => setOffset(0)}>Today</button>
        <div style={{ flex: 1 }} />
        <span className="kicker">Plot by</span>
        <div className="segmented">
          {(["publish", "production", "both"] as CalendarDateMode[]).map((m) => (
            <button key={m} className={`seg ${dateMode === m ? "active" : ""}`} onClick={() => setDateMode(m)}>
              {m[0].toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <p className="small muted" style={{ margin: "0 0 12px" }}>
        <span style={{ borderLeft: "3px solid var(--text)", paddingLeft: 6 }}>solid = publish</span>
        &nbsp;&nbsp;
        <span style={{ borderLeft: "3px dashed var(--text-faint)", paddingLeft: 6 }}>dashed = production</span>
      </p>

      <div className="cal-dow">
        {DOW.map((d) => <span key={d}>{d}</span>)}
      </div>
      <div className="calendar">
        {cells.map(({ date, dim }, i) => {
          const key = iso(date);
          const evs = byDate[key] ?? [];
          const isOpen = expanded.has(key);
          const shown = isOpen ? evs : evs.slice(0, 3);
          return (
            <div key={i} className={`cal-cell ${dim ? "dim" : ""} ${key === today ? "today" : ""}`}>
              <span className="cal-daynum">{date.getDate()}{key === today ? " · today" : ""}</span>
              {shown.map((ev, j) => {
                const p = getPlatform(platforms, ev.entry.platformId);
                return (
                  <button
                    key={j}
                    className={`cal-event ${U_CLASS[ev.entry.urgencyRank]} ${ev.ghost ? "ghost" : ""}`}
                    onClick={() => onEdit(ev.entry)}
                    title={ev.entry.title}
                  >
                    {p && <PlatformIcon iconKey={p.iconKey} size={12} />}
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{ev.entry.title}</span>
                    <span className="etype">{ev.kind}</span>
                  </button>
                );
              })}
              {evs.length > 3 && (
                <button
                  className="cal-event"
                  style={{ justifyContent: "center", color: "var(--text-muted)" }}
                  onClick={() => setExpanded((prev) => {
                    const n = new Set(prev);
                    if (n.has(key)) n.delete(key); else n.add(key);
                    return n;
                  })}
                >
                  {isOpen ? "Show less" : `+${evs.length - 3} more`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {dateMode !== "publish" && (
        <div className="cal-rail">
          <h3>No production date — won&apos;t appear on the production layer ({noProduction.length})</h3>
          <div className="rail-items">
            {noProduction.length === 0 && <span className="muted small">None.</span>}
            {noProduction.map((e) => (
              <button key={e.id} className={`cal-event ${U_CLASS[e.urgencyRank]}`} onClick={() => onEdit(e)}>
                {e.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
