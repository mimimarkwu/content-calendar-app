"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { safeNext, useAuthHydrated, useAuthStore } from "@/lib/auth";
import { GoogleButton } from "@/components/GoogleButton";

function SignupInner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const session = useAuthStore((s) => s.session);
  const hydrated = useAuthHydrated();
  const signUp = useAuthStore((s) => s.signUp);
  const signInWithOAuth = useAuthStore((s) => s.signInWithOAuth);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (hydrated && session) router.replace(next);
  }, [hydrated, session, next, router]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) { setError("Passwords don't match."); return; }
    const res = signUp({ name, email, password });
    if (res.error) setError(res.error);
    else router.replace(next);
  }

  function google() {
    const res = signInWithOAuth("google");
    if (!res.error) router.replace(next);
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="logo"><span className="mark">▦</span> THE&nbsp;DESK</div>
        <h1>Create your account</h1>
        <p className="sub">Start planning and tracking your content.</p>

        <GoogleButton label="Sign up with Google" onClick={google} />
        <div className="divider">or</div>

        <form onSubmit={submit}>
          <div className="field">
            <label>Name</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
          </div>
          <div className="field">
            <label>Confirm password</label>
            <input className="input" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••" />
          </div>

          {error && <p className="hint" style={{ color: "var(--critical)", marginBottom: 10 }}>{error}</p>}

          <button className="btn btn-primary btn-block" type="submit">Create account</button>
        </form>

        <div className="auth-foot">Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`}>Sign in</Link></div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="auth-wrap"><div className="auth-card"><p className="sub">Loading…</p></div></div>}>
      <SignupInner />
    </Suspense>
  );
}
