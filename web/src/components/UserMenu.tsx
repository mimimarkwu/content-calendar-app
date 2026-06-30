"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthStore } from "@/lib/auth";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

export function UserMenu() {
  const session = useAuthStore((s) => s.session);
  const signOut = useAuthStore((s) => s.signOut);
  const router = useRouter();
  const [open, setOpen] = useState(false);

  if (!session) return null;

  return (
    <div className="dropdown">
      <button className="user-chip" onClick={() => setOpen((o) => !o)}>
        <span className="avatar">{initials(session.name)}</span>
        <span className="small">{session.name}</span>
      </button>
      {open && (
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 30 }} onClick={() => setOpen(false)} />
          <div className="menu" style={{ position: "absolute", top: "calc(100% + 6px)", right: 0, zIndex: 31, minWidth: 220 }}>
            <div style={{ padding: "8px" }}>
              <div style={{ fontWeight: "var(--fw-med)" }}>{session.name}</div>
              <div className="small muted">{session.email}</div>
            </div>
            <Link className="menu-row" href="/settings" onClick={() => setOpen(false)} style={{ borderBottom: "none" }}>
              Account Settings
            </Link>
            <button
              className="menu-row"
              style={{ width: "100%", background: "none", border: "none", textAlign: "left", cursor: "pointer", font: "inherit", color: "var(--text)" }}
              onClick={() => { setOpen(false); signOut(); router.replace("/login"); }}
            >
              Sign Out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
