"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";

export function AppHeader() {
  const pathname = usePathname();
  const onSettings = pathname?.startsWith("/settings");
  return (
    <header className="app-header">
      <Link href="/" className="logo" style={{ borderBottom: "none" }}>
        <span className="mark">▦</span> THE&nbsp;DESK
      </Link>
      <Link className={`nav-link ${!onSettings ? "active" : ""}`} href="/" style={{ borderBottom: undefined }}>
        Calendar
      </Link>
      <Link className={`nav-link ${onSettings ? "active" : ""}`} href="/settings">
        Settings
      </Link>
      <div className="header-spacer" />
      <ThemeToggle />
      <UserMenu />
    </header>
  );
}
