"use client";

import { useState } from "react";
import { useAppStore, useHydrated } from "@/lib/store";
import { firstClass, others } from "@/lib/platforms";
import { FIELD_LABELS } from "@/lib/types";
import type { FieldKey, OverrideDecision, PlatformConfig } from "@/lib/types";
import { PlatformIcon } from "./PlatformIcon";
import { Switch } from "./ui";

const FIELD_ORDER: FieldKey[] = ["platform", "countdown", "badge", "urgency", "project", "tasks", "notes", "publishDate"];
const SECTIONS = [
  { id: "projects", label: "Projects" },
  { id: "display", label: "Card Display" },
  { id: "platforms", label: "Platforms" },
  { id: "ai", label: "AI Behavior" },
  { id: "data", label: "Data" },
] as const;
type SectionId = (typeof SECTIONS)[number]["id"];

export function SettingsView() {
  const hydrated = useHydrated();
  const [section, setSection] = useState<SectionId>("projects");
  const store = useAppStore();

  if (!hydrated) {
    return <main className="app-main"><div className="editorial-head"><div className="kicker">Loading…</div></div></main>;
  }

  return (
    <main className="app-main">
      <div className="editorial-head">
        <div className="kicker">Configuration</div>
        <h1>Settings</h1>
      </div>
      <div className="settings-wrap">
        <nav className="settings-nav">
          {SECTIONS.map((s) => (
            <button key={s.id} className={section === s.id ? "active" : ""} onClick={() => setSection(s.id)}>
              {s.label}
            </button>
          ))}
        </nav>
        <div>
          {section === "projects" && <ProjectsPanel />}
          {section === "display" && <DisplayPanel />}
          {section === "platforms" && <PlatformsPanel />}
          {section === "ai" && <AIPanel />}
          {section === "data" && <DataPanel />}
        </div>
      </div>
    </main>
  );
}

function ProjectsPanel() {
  const projects = useAppStore((s) => s.projects);
  const addProject = useAppStore((s) => s.addProject);
  const updateProject = useAppStore((s) => s.updateProject);
  const deleteProject = useAppStore((s) => s.deleteProject);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#9aa98f");

  return (
    <section className="panel">
      <h2>Projects</h2>
      <p className="sub">Group content and tasks. Tasks inherit a project from their linked content.</p>
      {projects.map((p) => (
        <div key={p.id} className="list-row">
          <input type="color" value={p.color} onChange={(e) => updateProject(p.id, { color: e.target.value })} style={{ width: 28, height: 28, border: "none", background: "none", padding: 0 }} />
          <input className="input" value={p.name} onChange={(e) => updateProject(p.id, { name: e.target.value })} style={{ flex: 1 }} />
          <button className="btn btn-sm btn-ghost" onClick={() => deleteProject(p.id)}>Delete</button>
        </div>
      ))}
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} style={{ width: 28, height: 28, border: "none", background: "none", padding: 0 }} />
        <input className="input" placeholder="New project name" value={name} onChange={(e) => setName(e.target.value)} style={{ flex: 1 }} />
        <button className="btn btn-primary" disabled={!name.trim()} onClick={() => { addProject(name.trim(), color); setName(""); }}>+ Add</button>
      </div>
    </section>
  );
}

function DisplayPanel() {
  const visibleFields = useAppStore((s) => s.preferences.visibleFields);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  return (
    <section className="panel">
      <h2>Card Display</h2>
      <p className="sub">Toggle which fields show on content cards. Hidden fields are removed everywhere.</p>
      {FIELD_ORDER.map((k) => (
        <label key={k} className="menu-row">
          {FIELD_LABELS[k]}
          <Switch checked={visibleFields[k]} onChange={(v) => updatePreferences({ visibleFields: { ...visibleFields, [k]: v } })} />
        </label>
      ))}
    </section>
  );
}

function PlatformRow({ p, canUp, canDown }: { p: PlatformConfig; canUp: boolean; canDown: boolean }) {
  const movePlatform = useAppStore((s) => s.movePlatform);
  const toggle = useAppStore((s) => s.togglePlatformFirstClass);
  return (
    <div className="list-row">
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ display: "flex", flexDirection: "column" }}>
          <button className="close" style={{ fontSize: 12, lineHeight: 1 }} disabled={!canUp} onClick={() => movePlatform(p.id, -1)} aria-label="Move up">▲</button>
          <button className="close" style={{ fontSize: 12, lineHeight: 1 }} disabled={!canDown} onClick={() => movePlatform(p.id, 1)} aria-label="Move down">▼</button>
        </span>
        <PlatformIcon iconKey={p.iconKey} size={16} />
        {p.name}
      </div>
      <Switch checked={p.isFirstClass} onChange={() => toggle(p.id)} />
    </div>
  );
}

function PlatformsPanel() {
  const platforms = useAppStore((s) => s.platforms);
  const fc = firstClass(platforms);
  const ot = others(platforms);
  return (
    <section className="panel">
      <h2>Platforms</h2>
      <p className="sub">Reorder priority and promote to first-class. First-class platforms get a filter chip and sit at the top of the picker; the rest live under &ldquo;Others&rdquo;.</p>
      <div className="pp-group-label">First-class</div>
      {fc.map((p, i) => <PlatformRow key={p.id} p={p} canUp={i > 0} canDown={i < fc.length - 1} />)}
      <div className="pp-group-label" style={{ marginTop: 14 }}>Others</div>
      {ot.map((p, i) => <PlatformRow key={p.id} p={p} canUp={i > 0} canDown={i < ot.length - 1} />)}
    </section>
  );
}

function AIPanel() {
  const prefs = useAppStore((s) => s.preferences);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  return (
    <section className="panel">
      <h2>AI Behavior <span className="muted small">(automation preferences)</span></h2>
      <p className="sub">Controls the deterministic urgency engine and Quick Organize prompts. No external AI is used in the MVP.</p>
      <label className="menu-row">
        Skip progress audit during Quick Organize
        <Switch checked={prefs.skipProgressAudit} onChange={(v) => updatePreferences({ skipProgressAudit: v })} />
      </label>
      <label className="menu-row">
        Skip override check during Quick Organize
        <Switch checked={prefs.skipOverrideCheck} onChange={(v) => updatePreferences({ skipOverrideCheck: v })} />
      </label>
      <div className="field" style={{ marginTop: 14, maxWidth: 340 }}>
        <label>Default decision for new manual overrides</label>
        <select className="select" value={prefs.defaultOverrideDecision} onChange={(e) => updatePreferences({ defaultOverrideDecision: e.target.value as OverrideDecision })}>
          <option value="ask">Ask me each time</option>
          <option value="allow">Let AI override automatically</option>
          <option value="keep">Always keep my setting (lock)</option>
        </select>
      </div>
    </section>
  );
}

function DataPanel() {
  const resetDemo = useAppStore((s) => s.resetDemo);
  return (
    <section className="panel">
      <h2>Data</h2>
      <p className="sub">Your data is stored locally in this browser (Phase 1). Supabase sync comes in a later phase.</p>
      <button className="btn" onClick={() => { if (confirm("Reset all data back to the demo seed?")) resetDemo(); }}>
        Reset to demo data
      </button>
    </section>
  );
}
