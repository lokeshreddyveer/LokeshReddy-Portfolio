"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";

export default function ArticleLikeButton({ slug }: { slug: string }) {
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { fetch(`/api/article-likes?slug=${encodeURIComponent(slug)}`, { cache: "no-store" }).then((r) => r.ok ? r.json() : null).then((d) => { if (d) setLiked(Boolean(d.liked)); }).catch(() => undefined); }, [slug]);
  const toggle = async () => { if (busy || liked) return; setBusy(true); try { const r = await fetch(`/api/article-likes?slug=${encodeURIComponent(slug)}`, { method: "POST" }); const d = await r.json(); if (r.ok) setLiked(Boolean(d.liked)); } finally { setBusy(false); } };
  return <button type="button" className={`article-like-button${liked ? " is-liked" : ""}`} aria-label={liked ? "Remove your like from this article" : "Like this article"} aria-pressed={liked} aria-busy={busy} onClick={toggle} disabled={busy || liked}><Heart size={15} fill={liked ? "currentColor" : "none"} aria-hidden="true" /><span>{liked ? "Liked" : "Like"}</span></button>;
}
