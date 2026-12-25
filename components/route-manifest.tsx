"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function RouteManifest() {
  const pathname = usePathname() || "/";

  useEffect(() => {
    if (pathname === "/chats" || pathname.startsWith("/chats/")) return;
    let link = document.head.querySelector<HTMLLinkElement>("link[data-route-manifest]");
    if (!link) {
      link = document.createElement("link");
      link.rel = "manifest";
      link.dataset.routeManifest = "true";
      document.head.appendChild(link);
    }
    link.href = `/manifest.webmanifest?path=${encodeURIComponent(pathname)}`;
  }, [pathname]);

  return null;
}
