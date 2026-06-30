"use client";

import type { ContentEntry, FieldKey, PlatformConfig, Project, Task } from "@/lib/types";
import { ContentCard } from "./ContentCard";

export function Board({
  entries,
  tasks,
  projects,
  platforms,
  fields,
  onEdit,
  onOverride,
  onCycleTask,
  onAddTask,
}: {
  entries: ContentEntry[];
  tasks: Task[];
  projects: Project[];
  platforms: PlatformConfig[];
  fields: Record<FieldKey, boolean>;
  onEdit: (e: ContentEntry) => void;
  onOverride: (e: ContentEntry) => void;
  onCycleTask: (taskId: string) => void;
  onAddTask: (e: ContentEntry) => void;
}) {
  if (entries.length === 0) {
    return <div className="empty">No content matches your filters.</div>;
  }
  return (
    <>
      <div className="group-label">Sorted by urgency</div>
      <div className="grid stagger">
        {entries.map((e) => (
          <ContentCard
            key={e.id}
            entry={e}
            tasks={tasks.filter((t) => t.contentId === e.id)}
            project={projects.find((p) => p.id === e.projectId)}
            platforms={platforms}
            fields={fields}
            onEdit={onEdit}
            onOverride={onOverride}
            onCycleTask={onCycleTask}
            onAddTask={onAddTask}
          />
        ))}
      </div>
    </>
  );
}
