"use client";

import { useEffect, useState } from "react";

export default function ArticleReaderCount({ slug }: { slug: string }) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/article-reads?slug=${encodeURIComponent(slug)}`, { method: "POST", credentials: "same-origin" })
      .then((response) => response.ok ? response.json() : null)
      .then((payload: { count?: number } | null) => { if (active && payload?.count) setCount(payload.count); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [slug]);

  return <span className="article-reader-count" aria-live="polite"><small>READERS</small><i aria-hidden="true" /><strong>{count === null ? "—" : count.toLocaleString()}</strong></span>;
}
