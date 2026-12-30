"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import ReddyConcierge from "@/components/reddy-concierge";
import RouteManifest from "@/components/route-manifest";
import Robot from "@/components/journey/robot";
import VisitorCount from "@/components/visitor-count";

const links = [
  ["work", "/projects"], ["career", "/experience"], ["how I build", "/how-i-build"], ["about", "/about"],
] as const;

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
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
    queueMicrotask(() => { setMobileMenuOpen(false); });
  }, [pathname]);

  const menuForPath = pathname;

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const close = (event: MouseEvent) => { if (!header.current?.contains(event.target as Node)) { setMobileMenuOpen(false); } };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setMobileMenuOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", escape); };
  }, [mobileMenuOpen]);

  return <>
    <RouteManifest />
    <motion.header ref={header} className="minimal-nav full-nav" initial={false} animate={{ opacity: 1 }} transition={{ duration: 0.18, ease: "easeOut" }}>
      <div className="minimal-brand">
        <a className="minimal-logo" href="/" aria-label="Lokesh Reddy V home"><span className="lrv-wordmark" aria-hidden="true"><span>L</span><span>R</span><span className="lrv-wordmark-v">V</span></span></a>
        <span className="minimal-tagline">Lokesh Reddy V.</span>
      </div>
      <nav className="full-nav-links" aria-label="Primary navigation">
        {links.map(([label, href]) => <a key={href} className={menuForPath.startsWith(href) ? "active" : ""} href={href} aria-current={menuForPath.startsWith(href) ? "page" : undefined}>{label}</a>)}
        <a className="nav-contact" href="/contact">say hello</a>
      </nav>
      <div className="mobile-nav-actions">
        <button className="mobile-nav-toggle" type="button" aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen} aria-controls="mobile-navigation" onClick={() => setMobileMenuOpen(value => !value)}>{mobileMenuOpen ? <X /> : <Menu />}</button>
      </div>
      <AnimatePresence>{mobileMenuOpen && <motion.nav id="mobile-navigation" className="full-mobile-nav" aria-label="Mobile navigation" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
        {links.map(([label, href]) => <a key={href} className={menuForPath.startsWith(href) ? "active" : ""} href={href} aria-current={menuForPath.startsWith(href) ? "page" : undefined} onClick={() => setMobileMenuOpen(false)}>{label}</a>)}
        <a href="/contact" onClick={() => setMobileMenuOpen(false)}>say hello</a>
      </motion.nav>}</AnimatePresence>
    </motion.header>
    <div id="main-content">{children}</div>
    <footer className="site-footer">
      <div className="footer-scene" aria-hidden="true"><Robot /></div>
      <div className="shell footer-grid">
        <div className="footer-intro">
          <p className="footer-title">Thanks for reading.</p>
          <p>I’m Lokesh, a Generative AI Engineer in the United States.</p>
          <a className="footer-mail" href="mailto:contact@lokeshreddy.dev">contact@lokeshreddy.dev</a>
        </div>
        <nav aria-label="Explore">
          <h2>Explore</h2>
          <a href="/projects">Work</a><a href="/experience">Career</a><a href="/how-i-build">How I build</a>
        </nav>
        <nav aria-label="More">
          <h2>More</h2>
          <a href="/about">About</a><a href="/resume">Résumé</a><a href="/apps">Apps</a>
        </nav>
        <nav aria-label="Elsewhere">
          <h2>Elsewhere</h2>
          <a href="https://www.linkedin.com/in/lokeshreddy-v/" target="_blank" rel="noreferrer noopener">LinkedIn</a><a href="/contact">Contact</a>
        </nav>
      </div>
      <div className="shell footer-base">
        <small>© {new Date().getFullYear()} Lokesh Reddy V.</small>
        <VisitorCount />
        <span><a href="/privacy">Privacy</a><a href="/terms">Terms</a></span>
      </div>
    </footer>
    <ReddyConcierge />
  </>;
}
