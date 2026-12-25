"use client";

import { FormEvent, useState } from "react";
import { Download, FileArchive, Trash2, Upload } from "lucide-react";

type Asset = { objectKey: string; contentType: string; size: number };

export default function AdminStorageControls({
  initialAssets,
}: {
  initialAssets: Asset[];
}) {
  const [assets, setAssets] = useState(initialAssets);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file =
      form.querySelector<HTMLInputElement>("input[type=file]")?.files?.[0];
    if (!file) return;
    setBusy(true);
    const body = new FormData();
    body.append("file", file);
    const response = await fetch("/api/admin/assets", { method: "POST", body });
    const data = await response.json().catch(() => ({}));
    setMessage(
      response.ok
        ? "Asset uploaded to private storage."
        : data.error || "Upload failed.",
    );
    if (response.ok) {
      const list = await fetch("/api/admin/assets").then((r) => r.json());
      setAssets(list.assets || []);
      form.reset();
    }
    setBusy(false);
  }
  async function remove(key: string) {
    if (!confirm("Delete this stored asset permanently?")) return;
    setBusy(true);
    const response = await fetch("/api/admin/assets", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ key }),
    });
    setMessage(response.ok ? "Asset deleted." : "Could not delete asset.");
    if (response.ok)
      setAssets((items) => items.filter((item) => item.objectKey !== key));
    setBusy(false);
  }
  return (
    <>
      <form className="admin-storage-upload" onSubmit={upload}>
        <label className="admin-file-picker">
          <Upload size={16} />
          <span>Choose file</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,application/pdf"
          />
          <small>No file selected</small>
        </label>
        <button className="admin-cloud-action" type="submit" disabled={busy}>
          Upload asset <Upload size={15} />
        </button>
      </form>
      {message && (
        <p className="admin-cloud-message" role="status">
          {message}
        </p>
      )}
      <div className="admin-asset-list">
        {assets.length ? (
          assets.map((asset) => (
            <div key={asset.objectKey}>
              <FileArchive size={15} />
              <span title={asset.objectKey}>
                <a className="admin-asset-name" title={`Open ${asset.objectKey}`} href={`/api/admin/assets?key=${encodeURIComponent(asset.objectKey)}&view=1`} target="_blank" rel="noreferrer">{asset.objectKey.split("/").pop()}</a>
              </span>
              <small>
                {Math.ceil(asset.size / 1024)} KB · {asset.contentType}
              </small>
              <a
                className="admin-asset-download"
                href={`/api/admin/assets?key=${encodeURIComponent(asset.objectKey)}`}
                download
                aria-label={`Download ${asset.objectKey}`}
              >
                <Download size={14} />
              </a>
              <button
                type="button"
                onClick={() => void remove(asset.objectKey)}
                disabled={busy}
                aria-label={`Delete ${asset.objectKey}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        ) : (
          <p className="admin-cloud-muted">No managed assets.</p>
        )}
      </div>
    </>
  );
}
