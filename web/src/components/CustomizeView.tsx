"use client";

import { useState } from "react";
import { FIELD_LABELS } from "@/lib/types";
import type { FieldKey } from "@/lib/types";
import { Switch } from "./ui";

const ORDER: FieldKey[] = [
  "platform",
  "countdown",
  "badge",
  "urgency",
  "project",
  "tasks",
  "notes",
  "publishDate",
];

export function CustomizeView({
  fields,
  onChange,
}: {
  fields: Record<FieldKey, boolean>;
  onChange: (key: FieldKey, value: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const anyHidden = ORDER.some((k) => !fields[k]);

  return (
    <div className="dropdown">
      <button className="btn" onClick={() => setOpen((o) => !o)}>
        Customize View {anyHidden && <span className="dot" />} <span style={{ fontSize: 10 }}>▾</span>
      </button>
      {open && (
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 30 }} onClick={() => setOpen(false)} />
          <div className="menu" style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, zIndex: 31 }}>
            <div className="menu-title">Show fields on cards</div>
            {ORDER.map((k) => (
              <label key={k} className="menu-row">
                {FIELD_LABELS[k]}
                <Switch checked={fields[k]} onChange={(v) => onChange(k, v)} />
              </label>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
