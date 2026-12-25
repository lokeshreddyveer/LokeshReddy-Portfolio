"use client";

import { useEffect } from "react";

export default function ArticleTraversalKeys({ previousHref, nextHref }: { previousHref?: string; nextHref?: string }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.altKey || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      const href = event.key === "ArrowLeft" ? previousHref : nextHref;
      if (!href) return;
      event.preventDefault();
      window.location.assign(href);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previousHref, nextHref]);
  return null;
}
