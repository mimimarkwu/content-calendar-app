"use client";

// OAuth/PKCE return landing. In Phase 3 this exchanges the code for a Supabase
// session (server route). For the mock it simply forwards to the destination.
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { safeNext } from "@/lib/auth";

function CallbackInner() {
  const router = useRouter();
  const params = useSearchParams();
  useEffect(() => {
    router.replace(safeNext(params.get("next")));
  }, [router, params]);
  return (
    <div className="auth-wrap">
      <div className="auth-card"><p className="sub">Signing you in…</p></div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<div className="auth-wrap"><div className="auth-card"><p className="sub">Signing you in…</p></div></div>}>
      <CallbackInner />
    </Suspense>
  );
}
