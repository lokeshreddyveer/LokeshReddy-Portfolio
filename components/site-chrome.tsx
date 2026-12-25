"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import ReddyConcierge from "@/components/reddy-concierge";
import RouteManifest from "@/components/route-manifest";
import DirectChatPromo from "@/components/direct-chat-promo";

const links = [
  ["projects", "/projects"], ["apps", "/apps"], ["experience", "/experience"], ["notes", "/notes"],
] as const;

const menuLinks = [
  ["architecture", "/architecture"], ["studio", "/studio"], ["playground", "/playground"],
  ["resources", "/resources"], ["about", "/about"], ["standards", "/standards"], ["contact", "/contact"],
] as const;

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = "dark";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      anchors: true,
      allowNestedScroll: true,
      autoRaf: false,
    });
    let frame = 0;
    const raf = (time: number) => { lenis.raf(time); frame = requestAnimationFrame(raf); };
    frame = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(frame); lenis.destroy(); };
  }, []);

  useEffect(() => {
    queueMicrotask(() => { setMenuOpen(false); setMobileMenuOpen(false); });
  }, [pathname]);

  const menuForPath = pathname;
  const isEmailAdmin = pathname.startsWith("/admin/email");
  const isChats = pathname === "/chats" || pathname.startsWith("/chats/");

  useEffect(() => {
    if (!menuOpen && !mobileMenuOpen) return;
    const close = (event: MouseEvent) => { if (!header.current?.contains(event.target as Node)) { setMenuOpen(false); setMobileMenuOpen(false); } };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setMenuOpen(false); setMobileMenuOpen(false); } };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", escape); };
  }, [menuOpen, mobileMenuOpen]);

  if (isChats) return <>{children}</>;

  return <>
    <RouteManifest />
    <motion.header ref={header} className="minimal-nav full-nav" initial={false} animate={{ opacity: 1 }} transition={{ duration: 0.18, ease: "easeOut" }}>
      <div className="minimal-brand">
        <a className="minimal-logo" href="/" aria-label="Lokesh Reddy V home"><span className="lrv-wordmark" aria-hidden="true"><span>L</span><span>R</span><span className="lrv-wordmark-v">V</span></span></a>
        <span className="minimal-tagline">/ ENGINEERING SYSTEMS</span>
      </div>
      <nav className="full-nav-links" aria-label="Primary navigation">
        {links.map(([label, href]) => <a key={href} className={menuForPath.startsWith(href) ? "active" : ""} href={href} aria-current={menuForPath.startsWith(href) ? "page" : undefined}>{label}</a>)}
        <div className="full-nav-dropdown">
          <button className="full-nav-menu-trigger" type="button" aria-label="Open more sections" aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}>{menuOpen ? <X size={15} /> : <Menu size={15} />}</button>
          {menuOpen && <div className="full-nav-dropdown-menu">{menuLinks.map(([label, href]) => <a key={href} className={menuForPath.startsWith(href) ? "active" : ""} href={href} aria-current={menuForPath.startsWith(href) ? "page" : undefined}>{label}</a>)}</div>}
        </div>
        <a className="nav-contact" href="/contact">let’s talk</a>
      </nav>
      <div className="mobile-nav-actions">
        <button className="mobile-nav-toggle" type="button" aria-expanded={mobileMenuOpen} aria-controls="mobile-navigation" onClick={() => setMobileMenuOpen(value => !value)}>{mobileMenuOpen ? <X /> : <Menu />}</button>
      </div>
      <AnimatePresence>{mobileMenuOpen && <motion.nav id="mobile-navigation" className="full-mobile-nav" aria-label="Mobile navigation" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
        {links.map(([label, href]) => <a key={href} className={menuForPath.startsWith(href) ? "active" : ""} href={href} aria-current={menuForPath.startsWith(href) ? "page" : undefined} onClick={() => setMobileMenuOpen(false)}>{label}</a>)}
        {menuLinks.map(([label, href]) => <a key={href} className={menuForPath.startsWith(href) ? "active" : ""} href={href} aria-current={menuForPath.startsWith(href) ? "page" : undefined} onClick={() => setMobileMenuOpen(false)}>{label}</a>)}
        <a href="/admin" onClick={() => setMobileMenuOpen(false)}>admin</a>
        <a href="/contact" onClick={() => setMobileMenuOpen(false)}>let’s talk</a>
      </motion.nav>}</AnimatePresence>
    </motion.header>
    <div id="main-content"><DirectChatPromo />{children}</div>
    {!isEmailAdmin && <footer className="global-footer"><div className="minimal-container"><div><strong>LOKESH REDDY V</strong><span className="global-footer-status">OPERATIONS NORMAL / UNITED STATES</span><small>© {new Date().getFullYear()} Lokesh Reddy V. All rights reserved.</small></div><nav><a href="/studio">studio</a><a href="/projects">projects</a><a href="/apps">apps</a><a href="/architecture">architecture</a><a href="/resources">resources</a><a href="/security">security</a><a href="/chats" target="_blank" rel="noreferrer">direct chat</a><span className="footer-paused-item" aria-label="Résumé currently paused">résumé</span><a href="/standards">standards</a><a href="/privacy">privacy</a><a href="/terms">terms</a><a className="admin-footer-link" href="/admin">admin</a></nav></div></footer>}
    {!isEmailAdmin && <ReddyConcierge />}
  </>;
}
