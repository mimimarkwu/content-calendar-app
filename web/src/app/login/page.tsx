"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { safeNext, useAuthHydrated, useAuthStore } from "@/lib/auth";
import { GoogleButton } from "@/components/GoogleButton";

const MAX_ATTEMPTS = 5;
const LOCK_MS = 60_000;

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const session = useAuthStore((s) => s.session);
  const hydrated = useAuthHydrated();
  const signInWithPassword = useAuthStore((s) => s.signInWithPassword);
  const signInWithOAuth = useAuthStore((s) => s.signInWithOAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (hydrated && session) router.replace(next);
  }, [hydrated, session, next, router]);

  // Restore any in-progress lockout from a previous page load.
  useEffect(() => {
    try {
      const lu = Number(localStorage.getItem("cc-login-locked") || 0);
      const at = Number(localStorage.getItem("cc-login-attempts") || 0);
      setAttempts(at);
      if (lu > Date.now()) { setLockedUntil(lu); setNow(Date.now()); }
    } catch {}
  }, []);

  const locked = now < lockedUntil;
  useEffect(() => {
    if (!locked) return;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= lockedUntil) {
        setLockedUntil(0);
        setAttempts(0);
        try {
          localStorage.removeItem("cc-login-locked");
          localStorage.removeItem("cc-login-attempts");
        } catch {}
      }
    }, 500);
    return () => clearInterval(t);
  }, [locked, lockedUntil]);

  function clearLockout() {
    try {
      localStorage.removeItem("cc-login-attempts");
      localStorage.removeItem("cc-login-locked");
    } catch {}
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (locked) return;
    const res = signInWithPassword({ email, password });
    if (res.error) {
      const a = attempts + 1;
      setAttempts(a);
      try { localStorage.setItem("cc-login-attempts", String(a)); } catch {}
      if (a >= MAX_ATTEMPTS) {
        const until = Date.now() + LOCK_MS;
        setLockedUntil(until);
        setNow(Date.now());
        try { localStorage.setItem("cc-login-locked", String(until)); } catch {}
      }
      setError(res.error);
    } else {
      clearLockout();
      router.replace(next);
    }
  }

  function google() {
    const res = signInWithOAuth("google");
    if (!res.error) { clearLockout(); router.replace(next); }
  }

  const remaining = Math.max(0, Math.ceil((lockedUntil - now) / 1000));
  const mmss = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="logo"><span className="mark">▦</span> THE&nbsp;DESK</div>
        <h1>Welcome back</h1>
        <p className="sub">Sign in to your content calendar.</p>

        <p className="hint" style={{ padding: "8px 12px", border: "1px solid var(--border-strong)", borderRadius: "var(--r-ctl)", marginBottom: 16 }}>
          Demo login. Username <b>admin</b>, password <b>admin</b>
        </p>

        <GoogleButton label="Continue with Google" onClick={google} />
        <div className="divider">or</div>

        <form onSubmit={submit}>
          <div className="field">
            <label>Email or username</label>
            <input className="input" type="text" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com or admin" />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            <Link className="hint" href="/forgot-password" style={{ alignSelf: "flex-end", borderBottom: "none" }}>Forgot password?</Link>
          </div>

          {error && !locked && <p className="hint" style={{ color: "var(--critical)", marginBottom: 10 }}>{error}</p>}
          {locked && <p className="hint" style={{ color: "var(--critical)", marginBottom: 10 }}>Too many attempts. Try again in {mmss}.</p>}

          <button className="btn btn-primary btn-block" type="submit" disabled={locked}>Sign in</button>
        </form>

        <div className="auth-foot">Don&apos;t have an account? <Link href={`/signup?next=${encodeURIComponent(next)}`}>Sign up</Link></div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="auth-wrap"><div className="auth-card"><p className="sub">Loading…</p></div></div>}>
      <LoginInner />
    </Suspense>
  );
}
