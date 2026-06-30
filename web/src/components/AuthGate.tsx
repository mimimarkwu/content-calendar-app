"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthHydrated, useAuthStore } from "@/lib/auth";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const session = useAuthStore((s) => s.session);
  const hydrated = useAuthHydrated();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (hydrated && !session) {
      const next = encodeURIComponent(pathname || "/");
      router.replace(`/login?next=${next}`);
    }
  }, [hydrated, session, router, pathname]);

  if (!hydrated || !session) {
    return (
      <main className="app-main">
        <div className="editorial-head">
          <div className="kicker">{hydrated ? "Redirecting…" : "Loading…"}</div>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
