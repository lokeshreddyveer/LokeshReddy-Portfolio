"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, X } from "lucide-react";

const DISMISS_KEY = "direct-chat-promo-dismissed";

export default function DirectChatPromo() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pathname === "/" || pathname === "/privacy" || pathname === "/terms" || pathname.startsWith("/admin") || pathname.startsWith("/chats")) return;
    try { setVisible(window.localStorage.getItem(DISMISS_KEY) !== "1"); } catch { setVisible(true); }
  }, [pathname]);

  if (!visible) return null;

  function dismiss() {
    try { window.localStorage.setItem(DISMISS_KEY, "1"); } catch { /* Banner still closes when storage is unavailable. */ }
    setVisible(false);
  }

  return <aside className="direct-chat-promo" aria-label="Direct Chat announcement">
    <div className="direct-chat-promo-copy"><span className="direct-chat-promo-label"><i /> DIRECT CHAT / PRIVATE CHANNEL</span><strong>A quieter way to reach someone.</strong><span>Private one-to-one conversations using an exact User ID. No public directory. No friend requests.</span></div>
    <a className="direct-chat-promo-action" href="/chats" target="_blank" rel="noreferrer">Open Direct Chat <ArrowUpRight size={15} /></a>
    <button type="button" className="direct-chat-promo-close" onClick={dismiss} aria-label="Dismiss Direct Chat announcement"><X size={16} /></button>
  </aside>;
}
