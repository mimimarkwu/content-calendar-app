"use client";

import { useEffect } from "react";
import { useAppStore } from "@/lib/store";
import type { Theme } from "@/lib/types";

const THEMES: { id: Theme; label: string }[] = [
  { id: "viridian", label: "Viridian" },
  { id: "espresso", label: "Espresso" },
];

export function ThemeToggle() {
  const theme = useAppStore((s) => s.preferences.theme);
  const setTheme = useAppStore((s) => s.setTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("cc-theme", theme);
    } catch {}
  }, [theme]);

  return (
    <div className="segmented" role="group" aria-label="Palette">
      {THEMES.map((t) => (
        <button
          key={t.id}
          className={`seg ${theme === t.id ? "active" : ""}`}
          onClick={() => setTheme(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
