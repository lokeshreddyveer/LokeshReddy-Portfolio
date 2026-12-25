"use client";

import { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { startAuthentication } from "@simplewebauthn/browser";

export default function AdminLoginPage() {
  const params = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [totpMode, setTotpMode] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const go = () => window.location.assign(params.get("return_to") || "/admin/analytics");

  async function passkey() {
    setBusy(true);
    try {
      const r = await fetch("/api/admin/passkey/auth/options", { method: "POST" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      const response = await startAuthentication({ optionsJSON: d.options });
      const v = await fetch("/api/admin/passkey/auth/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: d.id, response }) });
      if (!v.ok) throw new Error((await v.json()).error || "Passkey failed");
      go();
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error ? e.message : "Passkey unavailable. Use password and authenticator code.");
    }
  }

  useEffect(() => { void passkey(); }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username, password, recoveryCode }) });
    const d = await r.json().catch(() => ({}));
    if (r.status === 202 && d.totpRequired) { setTotpMode(true); setBusy(false); return; }
    if (r.ok) go(); else { setError(d.error || "Unable to sign in."); setBusy(false); }
  }

  async function verifyCode(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await fetch("/api/admin/totp/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
    if (r.ok) go(); else { setError((await r.json().catch(() => ({}))).error || "Invalid authenticator code."); setBusy(false); }
  }

  return <main className="admin-login-page">
    <div className="admin-login-terminal" aria-hidden="true"><span>02:17:41 / OWNER ACCESS / TOTP REQUIRED</span><em>Restricted.</em></div>
    <section className="admin-login-card">
      <p className="kicker">PRIVATE / OWNER CONSOLE</p><h1>Sign in to Admin</h1>
      {totpMode && <p>Enter the six-digit code from your authenticator app.</p>}
      {totpMode ? <form onSubmit={verifyCode}><label>Authenticator code<input type="password" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ""))} autoComplete="one-time-code" required /></label>{error && <div className="admin-login-error" role="alert">{error}</div>}<button type="submit" disabled={busy}>{busy ? "Verifying…" : "Verify authenticator code"}</button></form> : <form onSubmit={submit}>
        <label>Username<input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" required /></label>
        <label>Password<div className="admin-password-field"><input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required /><button className="admin-password-toggle" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={16} strokeWidth={1.7} /> : <Eye size={16} strokeWidth={1.7} />}</button></div></label>
        <label>Recovery code (optional)<input value={recoveryCode} onChange={e => setRecoveryCode(e.target.value)} autoComplete="one-time-code" /></label>
        {error && <div className="admin-login-error" role="alert">{error}</div>}<button type="submit" disabled={busy}>{busy ? "Checking credentials…" : "Continue with password"}</button>
      </form>}
    </section>
  </main>;
}
