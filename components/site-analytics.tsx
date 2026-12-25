"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";
export default function SiteAnalytics() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname === "/chats" || pathname?.startsWith("/chats/")) return;
    const onClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest<HTMLElement>("[data-track]");
      if (target) trackEvent(target.dataset.track ?? "interaction", { path: window.location.pathname, label: target.dataset.trackLabel ?? "" });
    };
    document.addEventListener("click", onClick, { passive: true });
    return () => document.removeEventListener("click", onClick);
  }, [pathname]);
  return null;
}
