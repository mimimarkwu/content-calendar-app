"use client";

import { useMemo, useState } from "react";
import { useAppStore } from "@/lib/store";
import { firstClass, others } from "@/lib/platforms";
import { deriveProgressState, detectBadgeMismatch, urgencyLabel } from "@/lib/logic";
import { TASK_TYPES, URGENCY_RANKS } from "@/lib/types";
import type { ContentEntry, TaskType, UrgencyRank } from "@/lib/types";
import { PlatformIcon } from "./PlatformIcon";
import { BoltIcon, Modal, Switch } from "./ui";

const STATUS_CLASS: Record<string, string> = {
  "Not Started": "s-notstarted",
  "In Progress": "s-inprogress",
  Complete: "s-complete",
};

/* ---------------- Content form ---------------- */
export function ContentFormModal({
  entry,
  onClose,
}: {
  entry?: ContentEntry;
  onClose: () => void;
}) {
  const platforms = useAppStore((s) => s.platforms);
  const projects = useAppStore((s) => s.projects);
  const allTasks = useAppStore((s) => s.tasks);
  const addEntry = useAppStore((s) => s.addEntry);
  const updateEntry = useAppStore((s) => s.updateEntry);
  const addTask = useAppStore((s) => s.addTask);
  const cycleTaskStatus = useAppStore((s) => s.cycleTaskStatus);
  const deleteTask = useAppStore((s) => s.deleteTask);

  const editing = !!entry;
  const [title, setTitle] = useState(entry?.title ?? "");
  const [platformId, setPlatformId] = useState(entry?.platformId ?? "youtube");
  const [publishDate, setPublishDate] = useState(entry?.publishDate ?? "");
  const [productionDate, setProductionDate] = useState(entry?.productionDate ?? "");
  const [projectId, setProjectId] = useState(entry?.projectId ?? "");
  const [isSponsored, setIsSponsored] = useState(entry?.isSponsored ?? false);
  const [sponsorBrand, setSponsorBrand] = useState(entry?.sponsorBrand ?? "");
  const [sponsorNotes, setSponsorNotes] = useState(entry?.sponsorNotes ?? "");
  const [notes, setNotes] = useState(entry?.notes ?? "");
  const [newTaskType, setNewTaskType] = useState<TaskType>("Film");

  const linkedTasks = useMemo(
    () => (entry ? allTasks.filter((t) => t.contentId === entry.id) : []),
    [allTasks, entry],
  );

  const canSave = title.trim() !== "" && publishDate !== "";
  const fc = firstClass(platforms);
  const ot = others(platforms);

  function save() {
    if (!canSave) return;
    const payload = {
      title: title.trim(),
      platformId,
      publishDate,
      productionDate: productionDate || undefined,
      projectId: projectId || undefined,
      isSponsored,
      sponsorBrand: isSponsored ? sponsorBrand.trim() || undefined : undefined,
      sponsorNotes: isSponsored ? sponsorNotes.trim() || undefined : undefined,
      notes: notes.trim() || undefined,
    };
    if (editing && entry) updateEntry(entry.id, payload);
    else addEntry(payload);
    onClose();
  }

  return (
    <Modal
      title={editing ? "Edit Content" : "New Content"}
      onClose={onClose}
      footer={
        <>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!canSave} onClick={save}>
            {editing ? "Save Changes" : "Save Content"}
          </button>
        </>
      }
    >
      <div className="field">
        <label>Title <span className="required">*</span></label>
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Summer Q&A" />
      </div>

      <div className="field">
        <label>Platform <span className="required">*</span></label>
        <div className="pp-group-label">First-class</div>
        <div className="pp-grid">
          {fc.map((p) => (
            <button
              key={p.id}
              className={`pp-opt ${platformId === p.id ? "selected" : ""}`}
              onClick={() => setPlatformId(p.id)}
            >
              <PlatformIcon iconKey={p.iconKey} /> {p.name}
            </button>
          ))}
        </div>
        {ot.length > 0 && (
          <>
            <div className="pp-group-label">Others</div>
            <select className="select" value={ot.some((p) => p.id === platformId) ? platformId : ""} onChange={(e) => e.target.value && setPlatformId(e.target.value)}>
              <option value="">Select another platform…</option>
              {ot.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </>
        )}
      </div>

      <div className="row-2">
        <div className="field">
          <label>Publish date <span className="required">*</span></label>
          <input className="input" type="date" value={publishDate} onChange={(e) => setPublishDate(e.target.value)} />
        </div>
        <div className="field">
          <label>Production date <span className="optional">(optional)</span></label>
          <input className="input" type="date" value={productionDate} onChange={(e) => setProductionDate(e.target.value)} />
          <span className="hint">If this passes and the post isn&apos;t in production, it becomes Critical.</span>
        </div>
      </div>

      <div className="field">
        <label>Project <span className="optional">(optional)</span></label>
        <select className="select" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
          <option value="">Ungrouped</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <div className="sponsor-block">
          <div className="sb-head">
            <label>$ Sponsored content</label>
            <Switch checked={isSponsored} onChange={setIsSponsored} />
          </div>
          {isSponsored && (
            <div className="row-2" style={{ marginTop: 12 }}>
              <div className="field" style={{ margin: 0 }}>
                <label>Sponsor brand</label>
                <input className="input" value={sponsorBrand} onChange={(e) => setSponsorBrand(e.target.value)} placeholder="e.g. AudioPro" />
              </div>
              <div className="field" style={{ margin: 0 }}>
                <label>Deal notes <span className="optional">(optional)</span></label>
                <input className="input" value={sponsorNotes} onChange={(e) => setSponsorNotes(e.target.value)} placeholder="e.g. code GEAR15" />
              </div>
            </div>
          )}
          {isSponsored && (
            <p className="hint" style={{ marginTop: 8 }}>
              Sponsored posts stay in the Sponsorship archive after publishing.
            </p>
          )}
        </div>
      </div>

      <div className="field">
        <label>Notes <span className="optional">(optional)</span></label>
        <textarea className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything to remember…" />
      </div>

      {editing && entry && (
        <div className="field">
          <label>Tasks</label>
          <div className="tasks">
            {linkedTasks.length === 0 && <div className="muted small">No tasks yet.</div>}
            {linkedTasks.map((t) => (
              <div key={t.id} className="task" style={{ cursor: "default" }}>
                <span>{t.type}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button className={`tstatus ${STATUS_CLASS[t.status]}`} style={{ background: "none", border: "none", cursor: "pointer", font: "inherit" }} onClick={() => cycleTaskStatus(t.id)}>
                    <span className="sdot" />{t.status}
                  </button>
                  <button className="close" style={{ fontSize: 16 }} onClick={() => deleteTask(t.id)} aria-label="Delete task">×</button>
                </span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <select className="select" style={{ width: "auto" }} value={newTaskType} onChange={(e) => setNewTaskType(e.target.value as TaskType)}>
              {TASK_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <button className="btn btn-sm" onClick={() => addTask({ contentId: entry.id, type: newTaskType, status: "Not Started" })}>
              + Add task
            </button>
          </div>
        </div>
      )}

      <div className="field">
        <label>Media <span className="optional">(optional)</span></label>
        <div className="media-drop disabled" title="Coming soon">
          <span className="coming-soon">Coming Soon</span>
          Drag &amp; drop or click to upload
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- Quick add task ---------------- */
export function TaskFormModal({
  contentId,
  onClose,
}: {
  contentId: string;
  onClose: () => void;
}) {
  const addTask = useAppStore((s) => s.addTask);
  const [type, setType] = useState<TaskType>("Film");
  const [dueDate, setDueDate] = useState("");

  return (
    <Modal
      title="Add Task"
      onClose={onClose}
      width={420}
      footer={
        <>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => { addTask({ contentId, type, status: "Not Started", dueDate: dueDate || undefined }); onClose(); }}>
            Add Task
          </button>
        </>
      }
    >
      <div className="field">
        <label>Type</label>
        <select className="select" value={type} onChange={(e) => setType(e.target.value as TaskType)}>
          {TASK_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>Due date <span className="optional">(optional)</span></label>
        <input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>
    </Modal>
  );
}

/* ---------------- Urgency override ---------------- */
export function OverrideModal({
  entry,
  onClose,
}: {
  entry: ContentEntry;
  onClose: () => void;
}) {
  const setUrgencyOverride = useAppStore((s) => s.setUrgencyOverride);
  const clearOverride = useAppStore((s) => s.clearOverride);
  const [rank, setRank] = useState<UrgencyRank>(entry.urgencyOverride ?? entry.urgencyRank);

  return (
    <Modal
      title="Set urgency"
      onClose={onClose}
      width={460}
      footer={
        <>
          {entry.overrideLockedByUser && (
            <button className="btn btn-ghost" onClick={() => { clearOverride(entry.id); onClose(); }}>
              Release lock
            </button>
          )}
          <button className="btn" onClick={() => { setUrgencyOverride(entry.id, rank, false); onClose(); }}>
            Yes, let AI override
          </button>
          <button className="btn btn-primary" onClick={() => { setUrgencyOverride(entry.id, rank, true); onClose(); }}>
            Keep my setting
          </button>
        </>
      }
    >
      <div className="field">
        <label>Urgency</label>
        <div className="segmented" style={{ flexWrap: "wrap" }}>
          {URGENCY_RANKS.map((r) => (
            <button key={r} className={`seg ${rank === r ? "active" : ""}`} onClick={() => setRank(r)}>
              {urgencyLabel(r)}
            </button>
          ))}
        </div>
      </div>
      <p className="small muted">
        Should the urgency engine be allowed to override this later? &ldquo;Keep my setting&rdquo; locks it (🔒) so
        Quick Organize won&apos;t change it without asking.
      </p>
    </Modal>
  );
}

/* ---------------- Quick Organize ---------------- */
export function QuickOrganizeModal({ onClose }: { onClose: () => void }) {
  const entries = useAppStore((s) => s.entries);
  const tasks = useAppStore((s) => s.tasks);
  const prefs = useAppStore((s) => s.preferences);
  const updateEntry = useAppStore((s) => s.updateEntry);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const clearOverride = useAppStore((s) => s.clearOverride);
  const runOrganize = useAppStore((s) => s.runOrganize);

  const conflicts = useMemo(
    () =>
      entries.filter((e) =>
        detectBadgeMismatch(e, tasks.filter((t) => t.contentId === e.id)),
      ),
    [entries, tasks],
  );
  const locks = useMemo(() => entries.filter((e) => e.overrideLockedByUser), [entries]);

  const [step, setStep] = useState<number>(prefs.skipProgressAudit ? 2 : 1);
  const [remember, setRemember] = useState(false);

  function syncOne(id: string) {
    updateEntry(id, {}); // recompute sets progressState = derived
  }
  function syncAllAndContinue() {
    conflicts.forEach((c) => updateEntry(c.id, {}));
    setStep(prefs.skipOverrideCheck ? 3 : 2);
  }
  function finish() {
    runOrganize();
    onClose();
  }

  // Step 3 breakdown (computed live after organize-on-open recompute already ran in store on edits)
  const counts = useMemo(() => {
    const c = { Critical: 0, "At Risk": 0, "Needs Attention": 0, "On Track": 0 } as Record<UrgencyRank, number>;
    entries.forEach((e) => c[e.urgencyRank]++);
    return c;
  }, [entries]);

  return (
    <Modal
      title={<span><BoltIcon size={16} /> Quick Organize</span>}
      onClose={onClose}
      width={560}
      footer={
        step === 1 ? (
          <>
            <button className="btn btn-ghost" onClick={() => setStep(prefs.skipOverrideCheck ? 3 : 2)}>Skip step</button>
            <button className="btn btn-primary" onClick={syncAllAndContinue}>
              {conflicts.length ? "Sync all & continue" : "Continue"}
            </button>
          </>
        ) : step === 2 ? (
          <>
            <button className="btn btn-ghost" onClick={() => setStep(3)}>Skip step</button>
            <button className="btn btn-primary" onClick={() => { if (remember) updatePreferences({ skipOverrideCheck: true }); setStep(3); }}>Continue</button>
          </>
        ) : (
          <button className="btn btn-primary" onClick={finish}>Done</button>
        )
      }
    >
      <div className="steps">
        <div className={`step ${step > 1 ? "done" : step === 1 ? "active" : ""}`}>
          <div className="num">{step > 1 ? "✓" : "1"}</div>Sync badges
        </div>
        <div className={`step ${step > 2 ? "done" : step === 2 ? "active" : ""}`}>
          <div className="num">{step > 2 ? "✓" : "2"}</div>Check overrides
        </div>
        <div className={`step ${step === 3 ? "active" : ""}`}>
          <div className="num">3</div>Apply ranking
        </div>
      </div>

      {step === 1 && (
        <>
          <p className="small muted">
            {conflicts.length
              ? `${conflicts.length} card(s) have a badge that doesn't match their tasks.`
              : "No badge conflicts found."}
          </p>
          {conflicts.map((c) => (
            <div key={c.id} className="conflict">
              <div>
                <div style={{ fontWeight: "var(--fw-med)" }}>{c.title}</div>
                <div className="vs">
                  badge <b>{c.progressState}</b> → tasks say{" "}
                  <b>{deriveProgressState(tasks.filter((t) => t.contentId === c.id))}</b>
                </div>
              </div>
              <button className="btn btn-sm btn-primary" onClick={() => syncOne(c.id)}>Sync</button>
            </div>
          ))}
        </>
      )}

      {step === 2 && (
        <>
          <p className="small muted">
            {locks.length
              ? `${locks.length} card(s) have a locked urgency you set. Keep or release?`
              : "No locked overrides."}
          </p>
          {locks.map((c) => (
            <div key={c.id} className="conflict">
              <div>
                <div style={{ fontWeight: "var(--fw-med)" }}>{c.title} 🔒</div>
                <div className="vs">locked at <b>{c.urgencyOverride}</b></div>
              </div>
              <button className="btn btn-sm" onClick={() => clearOverride(c.id)}>Release</button>
            </div>
          ))}
          <label className="menu-row" style={{ marginTop: 8 }}>
            <span className="small">Don&apos;t ask again, remember my choice</span>
            <Switch checked={remember} onChange={setRemember} />
          </label>
        </>
      )}

      {step === 3 && (
        <>
          <p className="small muted">Urgency recalculated for all {entries.length} entries:</p>
          <div className="card-row" style={{ gap: 14, marginTop: 8 }}>
            <span className="urgency critical">Critical · {counts.Critical}</span>
            <span className="urgency atrisk">At Risk · {counts["At Risk"]}</span>
            <span className="urgency attention">Needs Attn · {counts["Needs Attention"]}</span>
            <span className="urgency ontrack">On Track · {counts["On Track"]}</span>
          </div>
          <p className="small muted" style={{ marginTop: 16 }}>The board re-sorts with the most urgent first.</p>
        </>
      )}
    </Modal>
  );
}
