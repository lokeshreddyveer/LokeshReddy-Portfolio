"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  AlertTriangle,
  Cloud,
  Database,
  Download,
  FileArchive,
  RefreshCw,
  Trash2,
  Upload,
  Zap,
} from "lucide-react";

type Asset = {
  id: number;
  objectKey: string;
  contentType: string;
  size: number;
  createdAt: string;
};
type ErrorEvent = {
  id: number;
  route: string;
  message: string;
  createdAt: string;
};
type Job = {
  id: number;
  job: string;
  status: string;
  detail: string | null;
  createdAt: string;
};

export default function AdminCloudControls({
  environment,
  initialAssets,
  initialErrors,
  initialJobs,
}: {
  environment: string;
  initialAssets: Asset[];
  initialErrors: ErrorEvent[];
  initialJobs: Job[];
}) {
  const [assets, setAssets] = useState(initialAssets);
  const [errors] = useState(initialErrors);
  const [jobs, setJobs] = useState(initialJobs);
  const [bucket, setBucket] = useState<boolean | null>(null);
  const [settings, setSettings] = useState({
    analytics_retention_days: "90",
    rate_limit_public_per_minute: "30",
    edge_cache_mode: "standard",
  });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void fetch("/api/admin/assets")
      .then((r) => r.json())
      .then((d: { bucket?: boolean; assets?: Asset[] }) => {
        setBucket(Boolean(d.bucket));
        if (d.assets) setAssets(d.assets);
      })
      .catch(() => undefined);
    void fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d: { settings?: typeof settings }) => {
        if (d.settings) setSettings(d.settings);
      })
      .catch(() => undefined);
  }, []);

  async function saveSettings(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const r = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ settings }),
    });
    setMessage(
      r.ok
        ? "Cloud settings saved."
        : (await r.json().catch(() => ({}))).error ||
            "Could not save settings.",
    );
    setBusy(false);
  }
  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const file =
      form.querySelector<HTMLInputElement>("input[type=file]")?.files?.[0];
    if (!file) return;
    setBusy(true);
    setMessage("");
    const body = new FormData();
    body.append("file", file);
    const r = await fetch("/api/admin/assets", { method: "POST", body });
    const d = await r.json().catch(() => ({}));
    setMessage(
      r.ok
        ? "Asset uploaded to private object storage."
        : d.error || "Upload failed.",
    );
    if (r.ok) {
      const list = await fetch("/api/admin/assets")
        .then((x) => x.json())
        .catch(() => ({}));
      if (list.assets) setAssets(list.assets);
      form.reset();
    }
    setBusy(false);
  }
  async function remove(key: string) {
    if (!confirm("Delete this stored asset?")) return;
    setBusy(true);
    const r = await fetch("/api/admin/assets", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ key }),
    });
    setMessage(r.ok ? "Asset deleted." : "Could not delete asset.");
    if (r.ok)
      setAssets((items) => items.filter((item) => item.objectKey !== key));
    setBusy(false);
  }
  function download(key: string) {
    window.location.href = `/api/admin/assets?key=${encodeURIComponent(key)}`;
  }
  async function runMaintenance() {
    setBusy(true);
    setMessage("");
    const r = await fetch("/api/admin/maintenance", { method: "POST" });
    const d = await r.json().catch(() => ({}));
    setMessage(
      r.ok
        ? "Maintenance completed and recorded."
        : d.error || "Maintenance failed.",
    );
    if (r.ok)
      setJobs((items) => [
        {
          id: Date.now(),
          job: "operational-maintenance",
          status: "succeeded",
          detail: null,
          createdAt: new Date().toISOString(),
        },
        ...items,
      ]);
    setBusy(false);
  }

  return (
    <main className="admin-page admin-cloud-page">
      <div className="admin-tool-heading">
        <p className="admin-overline">OPERATIONS / CLOUD CONTROL</p>
        <h1>Cloud operations.</h1>
        <p>
          Manage edge delivery, runtime configuration, private assets,
          monitoring, rate limits, and maintenance from one owner-only surface.
        </p>
      </div>
      <section className="admin-shell">
        <div className="admin-topbar admin-tool-sessionbar">
          <div className="admin-identity">
            <Cloud size={16} />
            <span>Owner workspace</span>
            <span className="admin-private">OWNER ONLY</span>
          </div>
          <form action="/api/admin/logout" method="post">
            <button className="admin-signout" type="submit">
              Sign out
            </button>
          </form>
        </div>
        {message && (
          <p className="admin-cloud-message" role="status">
            {message}
          </p>
        )}
        <section className="admin-cloud-grid">
          <article className="admin-tool-card">
            <div className="admin-cloud-card-head">
              <Zap size={19} />
              <span className="admin-tool-status ok">EDGE</span>
            </div>
            <h2>CDN and edge delivery</h2>
            <p>
              Production pages are served through the Sites edge network. Cache
              mode controls how long immutable assets may be reused.
            </p>
            <form className="admin-cloud-form" onSubmit={saveSettings}>
              <label>
                Cache mode
                <select
                  value={settings.edge_cache_mode}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      edge_cache_mode: e.target.value,
                    })
                  }
                >
                  <option value="standard">Standard</option>
                  <option value="aggressive">Aggressive</option>
                  <option value="disabled">Disabled</option>
                </select>
              </label>
            </form>
          </article>
          <article className="admin-tool-card">
            <div className="admin-cloud-card-head">
              <Database size={19} />
              <span className={`admin-tool-status ${bucket ? "ok" : "review"}`}>
                {bucket ? "READY" : "SETUP"}
              </span>
            </div>
            <h2>Object storage</h2>
            <p>
              {bucket
                ? "Private R2 storage is connected for resumes, images, PDFs, and exports."
                : "Connect the BUCKET binding to enable private object storage."}
            </p>
            <a className="admin-cloud-action" href="/admin/cloud/storage">Manage files <span aria-hidden="true">→</span></a>
          </article>
          <article className="admin-tool-card">
            <div className="admin-cloud-card-head">
              <RefreshCw size={19} />
              <span className="admin-tool-status ok">ACTIVE</span>
            </div>
            <h2>Monitoring and rate limits</h2>
            <p>
              Errors are redacted before storage. Public API requests use
              durable D1 buckets instead of an in-memory-only limit.
            </p>
            <form className="admin-cloud-form" onSubmit={saveSettings}>
              <label>
                Requests per minute
                <input
                  type="number"
                  min="1"
                  max="3650"
                  value={settings.rate_limit_public_per_minute}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      rate_limit_public_per_minute: e.target.value,
                    })
                  }
                />
              </label>
              <label>
                Analytics retention (days)
                <input
                  type="number"
                  min="1"
                  max="3650"
                  value={settings.analytics_retention_days}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      analytics_retention_days: e.target.value,
                    })
                  }
                />
              </label>
              <button type="submit" disabled={busy}>
                Save settings
              </button>
            </form>
            <div className="admin-cloud-subhead">Recent errors</div>
            {errors.length ? (
              errors.slice(0, 5).map((item) => (
                <div className="admin-cloud-log" key={item.id}>
                  <AlertTriangle size={14} />
                  <span>
                    {item.route}: {item.message}
                  </span>
                </div>
              ))
            ) : (
              <p className="admin-cloud-muted">No recorded errors.</p>
            )}
          </article>
          <article className="admin-tool-card">
            <div className="admin-cloud-card-head">
              <RefreshCw size={19} />
              <span className="admin-tool-status ok">READY</span>
            </div>
            <h2>Scheduled maintenance</h2>
            <p>
              Prunes expired rate-limit buckets and old error telemetry. The
              same job can be called by your scheduler with the protected
              OPS_CRON_SECRET.
            </p>
            <button
              className="admin-cloud-action"
              type="button"
              onClick={() => void runMaintenance()}
              disabled={busy}
            >
              Run maintenance now
            </button>
            <div className="admin-cloud-subhead">Recent runs</div>
            {jobs.length ? (
              jobs.slice(0, 5).map((item) => (
                <div className="admin-cloud-log" key={item.id}>
                  <span>{item.job}</span>
                  <small>
                    {item.status} · {item.createdAt}
                  </small>
                </div>
              ))
            ) : (
              <p className="admin-cloud-muted">No runs recorded.</p>
            )}
          </article>
        </section>
      </section>
    </main>
  );
}
