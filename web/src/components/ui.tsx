"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { ContentEntry, PlatformConfig, ProgressState, Project } from "@/lib/types";
import { progressClass, urgencyClass, urgencyLabel } from "@/lib/logic";
import { getPlatform } from "@/lib/platforms";
import { PlatformIcon } from "./PlatformIcon";

export function BoltIcon({ size = 14 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" style={{ verticalAlign: "-2px" }}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

export function SearchIcon({ size = 14 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <line x1="16.5" y1="16.5" x2="21" y2="21" />
    </svg>
  );
}

export function UrgencyPill({ entry }: { entry: ContentEntry }) {
  return (
    <span className={`urgency ${urgencyClass(entry.urgencyRank)}`}>
      {urgencyLabel(entry.urgencyRank)}
      {entry.overrideLockedByUser && <span className="lock" title="Locked by you">🔒</span>}
    </span>
  );
}

export function ProgressBadge({ state }: { state: ProgressState }) {
  return (
    <span className={`badge ${progressClass(state)}`}>
      <span className="bdot" />
      {state}
    </span>
  );
}

export function ProjectTag({ project }: { project?: Project }) {
  if (!project) {
    return (
      <span className="tag muted">
        <span className="swatch" style={{ background: "var(--text-faint)" }} />
        Ungrouped
      </span>
    );
  }
  return (
    <span className="tag">
      <span className="swatch" style={{ background: project.color }} />
      {project.name}
    </span>
  );
}

export function SponsorTag({ brand }: { brand?: string }) {
  return <span className="tag sponsor">$ {brand || "Sponsored"}</span>;
}

export function PlatformLabel({
  platforms,
  platformId,
}: {
  platforms: PlatformConfig[];
  platformId: string;
}) {
  const p = getPlatform(platforms, platformId);
  if (!p) return <span className="platform">Unknown</span>;
  return (
    <span className="platform">
      <PlatformIcon iconKey={p.iconKey} />
      {p.name}
      {!p.isFirstClass && <span className="muted">(Others)</span>}
    </span>
  );
}

export function Modal({
  title,
  onClose,
  children,
  footer,
  width,
}: {
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const node = ref.current;
    const focusables = (): HTMLElement[] =>
      node
        ? Array.from(
            node.querySelectorAll<HTMLElement>(
              'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
            ),
          ).filter((el) => el.offsetParent !== null)
        : [];

    focusables()[0]?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const f = focusables();
        if (f.length === 0) return;
        const idx = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && idx <= 0) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && idx === f.length - 1) {
          e.preventDefault();
          f[0].focus();
        }
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="modal"
        ref={ref}
        role="dialog"
        aria-modal="true"
        style={width ? { maxWidth: width } : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function Switch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="switch">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="track" />
    </label>
  );
}
