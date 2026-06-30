"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuthStore } from "@/lib/auth";

export default function ForgotPasswordPage() {
  const resetPasswordForEmail = useAuthStore((s) => s.resetPasswordForEmail);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = resetPasswordForEmail(email);
    if (res.error) setError(res.error);
    else { setError(""); setSent(true); }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="logo"><span className="mark">▦</span> THE&nbsp;DESK</div>
        <h1>Reset password</h1>
        <p className="sub">We&apos;ll email you a link to reset it.</p>

        {sent ? (
          <p className="small" style={{ marginBottom: 16 }}>
            If an account exists for <b>{email}</b>, a reset link is on its way.
          </p>
        ) : (
          <form onSubmit={submit}>
            <div className="field">
              <label>Email</label>
              <input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            {error && <p className="hint" style={{ color: "var(--critical)", marginBottom: 10 }}>{error}</p>}
            <button className="btn btn-primary btn-block" type="submit">Send reset link</button>
          </form>
        )}

        <div className="auth-foot"><Link href="/login">Back to sign in</Link></div>
      </div>
    </div>
  );
}
