"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";
// one per browser tab, so a second click or the other format is not counted again
function countResumeDownload(event: MouseEvent) {
  if (!(event.target as Element).closest('a[download][href^="/resume/"]')) return;
  try {
    if (sessionStorage.getItem("resume-counted")) return;
    sessionStorage.setItem("resume-counted", "1");
  } catch { /* storage may be off: count the click */ }
  void fetch("/api/resume-downloads", { method: "POST", keepalive: true }).catch(() => {});
}

export default function SiteAnalytics() {
  const pathname = usePathname();
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest<HTMLElement>("[data-track]");
      if (target) trackEvent(target.dataset.track ?? "interaction", { path: window.location.pathname, label: target.dataset.trackLabel ?? "" });
    };
    document.addEventListener("click", onClick, { passive: true });
    document.addEventListener("click", countResumeDownload, true);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("click", countResumeDownload, true);
    };
  }, [pathname]);
  return null;
}
