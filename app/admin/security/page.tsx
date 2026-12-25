import { ArrowLeft, KeyRound, ShieldCheck } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { requireSiteOwner } from "@/app/chatgpt-auth";
import AdminSecurityControls from "@/components/admin-security-controls";

export const dynamic = "force-dynamic";

export default async function AdminSecurityPage() {
  const user = await requireSiteOwner("/admin/security");
  return <main className="admin-page admin-security-page"><PageHeading eyebrow="PRIVATE / OWNER CONSOLE" title="Security posture." intro="Authentication controls and enrollment status for the owner console."/><section className="admin-shell"><div className="admin-topbar"><div className="admin-identity"><ShieldCheck size={16}/><span>Signed in as <strong>{user.displayName}</strong></span><span className="admin-private">OWNER ONLY</span></div><div className="admin-topbar-actions"><a className="admin-back-link" href="/admin"><ArrowLeft size={14}/> Admin workspace</a><form action="/api/admin/logout" method="post"><button className="admin-signout" type="submit">Sign out</button></form></div></div><div className="admin-security-card"><div className="admin-security-icon"><KeyRound size={20}/></div><div><p className="admin-overline">CURRENT AUTHENTICATION</p><h2>Passkey + authenticator + recovery codes</h2><p>Passkeys are attempted first. Password fallback requires a time-based authenticator code. Recovery codes are one-time hashes.</p></div><span className="admin-security-status">ACTIVE</span></div><div className="admin-security-card admin-security-muted"><div className="admin-security-icon"><ShieldCheck size={20}/></div><div><p className="admin-overline">MFA / PASSKEY ENROLLMENT</p><h2>WebAuthn and authenticator controls</h2><p>Register a platform passkey and configure a TOTP authenticator app. Recovery codes can be regenerated when needed.</p><AdminSecurityControls/></div><span className="admin-security-status">AVAILABLE</span></div></section></main>;
}
