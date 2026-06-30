"use client";

import type {
  ContentEntry,
  FieldKey,
  PlatformConfig,
  Project,
  Task,
} from "@/lib/types";
import { formatCountdown } from "@/lib/util";
import {
  PlatformLabel,
  ProgressBadge,
  ProjectTag,
  SponsorTag,
  UrgencyPill,
} from "./ui";

const STATUS_CLASS: Record<string, string> = {
  "Not Started": "s-notstarted",
  "In Progress": "s-inprogress",
  Complete: "s-complete",
};

export function ContentCard({
  entry,
  tasks,
  project,
  platforms,
  fields,
  onEdit,
  onOverride,
  onCycleTask,
  onAddTask,
}: {
  entry: ContentEntry;
  tasks: Task[];
  project?: Project;
  platforms: PlatformConfig[];
  fields: Record<FieldKey, boolean>;
  onEdit: (e: ContentEntry) => void;
  onOverride: (e: ContentEntry) => void;
  onCycleTask: (taskId: string) => void;
  onAddTask: (e: ContentEntry) => void;
}) {
  const isPublished = entry.progressState === "Published";
  const cd = formatCountdown(entry.publishDate);
  const urgencyClass = {
    Critical: "u-critical",
    "At Risk": "u-atrisk",
    "Needs Attention": "u-attention",
    "On Track": "u-ontrack",
  }[entry.urgencyRank];

  return (
    <article className={`card ${urgencyClass}`}>
      <div className="card-top">
        <button
          className="card-title"
          style={{ background: "none", border: "none", padding: 0, textAlign: "left", color: "inherit", cursor: "pointer", font: "inherit", fontWeight: "var(--fw-med)" }}
          onClick={() => onEdit(entry)}
        >
          {entry.title}
        </button>
        {fields.urgency && (
          <button
            style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }}
            onClick={() => onOverride(entry)}
            title="Set urgency"
          >
            <UrgencyPill entry={entry} />
          </button>
        )}
      </div>

      {(fields.platform || fields.countdown || fields.publishDate) && (
        <div className="card-row">
          {fields.platform && <PlatformLabel platforms={platforms} platformId={entry.platformId} />}
          {fields.platform && (fields.countdown || fields.publishDate) && <span>·</span>}
          {fields.countdown && (
            <span className={`countdown ${cd.tone}`}>{isPublished ? "published" : cd.text}</span>
          )}
        </div>
      )}

      {(fields.badge || fields.project || entry.isSponsored) && (
        <div className="card-row">
          {fields.badge && <ProgressBadge state={entry.progressState} />}
          {fields.project && <ProjectTag project={project} />}
          {entry.isSponsored && <SponsorTag brand={entry.sponsorBrand} />}
        </div>
      )}

      {fields.tasks && (
        <div className="tasks">
          <div className="tlabel">Tasks · click to cycle</div>
          {tasks.length === 0 && (
            <div className="muted small" style={{ padding: "4px 2px" }}>
              No linked tasks yet.
            </div>
          )}
          {tasks.map((t) => (
            <button key={t.id} className="task" onClick={() => onCycleTask(t.id)}>
              <span>{t.type}</span>
              <span className={`tstatus ${STATUS_CLASS[t.status]}`}>
                <span className="sdot" />
                {t.status}
              </span>
            </button>
          ))}
          <button className="btn btn-sm btn-ghost" style={{ alignSelf: "flex-start" }} onClick={() => onAddTask(entry)}>
            + Task
          </button>
        </div>
      )}

      {fields.notes && entry.notes && <div className="notes">{entry.notes}</div>}
    </article>
  );
}
