"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";

type ArticleContinueReadingProps = {
  articleId: string;
  remainingMinutes: number;
  remainingWords: number;
  children: ReactNode;
};

export default function ArticleContinueReading({
  articleId,
  remainingMinutes,
  remainingWords,
  children,
}: ArticleContinueReadingProps) {
  // Keep the full article in the DOM for indexing and progressive enhancement,
  // but start after the lead section so Continue Reading is always visible.
  const [expanded, setExpanded] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const startRef = useRef<HTMLDivElement>(null);
  const pendingSectionRef = useRef<string | null>(null);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const updateHeight = () => {
      content.style.maxHeight = expanded ? `${content.scrollHeight}px` : "0px";
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(content);
    return () => observer.disconnect();
  }, [expanded]);

  useEffect(() => {
    const navigateToSection = (event: Event) => {
      const id = (event as CustomEvent<{ id?: string }>).detail?.id;
      if (!id) return;
      pendingSectionRef.current = id;
      if (!expanded) setExpanded(true);
      else window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    };
    window.addEventListener("article_section_requested", navigateToSection);
    return () => window.removeEventListener("article_section_requested", navigateToSection);
  }, [expanded]);

  useEffect(() => {
    if (!expanded || !pendingSectionRef.current) return;
    const id = pendingSectionRef.current;
    pendingSectionRef.current = null;
    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (!target) return;
        history.replaceState(null, "", `#${id}`);
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [expanded]);

  const toggle = () => {
    if (expanded) {
      setExpanded(false);
      window.requestAnimationFrame(() => {
        startRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        triggerRef.current?.focus();
      });
      return;
    }

    const scrollDepth = Math.round(
      (window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)) * 100,
    );
    window.dispatchEvent(new CustomEvent("article_continue_reading_clicked", {
      detail: { article_id: articleId, scroll_depth_percentage: scrollDepth, word_count_remaining: remainingWords },
    }));
    trackEvent("article_continue_reading_clicked", {
      label: articleId,
      scrollDepthPercentage: scrollDepth,
      wordCountRemaining: remainingWords,
    });
    setExpanded(true);
    window.requestAnimationFrame(() => {
      const firstHeading = contentRef.current?.querySelector<HTMLElement>("h2, h3");
      if (!firstHeading) return;
      firstHeading.tabIndex = -1;
      firstHeading.focus({ preventScroll: true });
    });
  };

  return (
    <div ref={startRef} className={`article-continue ${expanded ? "is-expanded" : "is-collapsed"}`}>
      <div
        id="article-extended-content"
        ref={contentRef}
        className="article-continue-content"
        aria-hidden="false"
      >
        <div className="article-continue-content-inner">{children}</div>
      </div>
      <div className="article-continue-controls">
        <span className="article-continue-status" aria-live="polite">
          {expanded
            ? "FULL ARTICLE OPEN // ALL SECTIONS VISIBLE"
            : `CONTINUE READING // ${remainingMinutes} MIN REMAINING`}
        </span>
        <button
          ref={triggerRef}
          type="button"
          className="article-continue-trigger"
          aria-expanded={expanded}
          aria-controls="article-extended-content"
          onClick={toggle}
        >
          {expanded ? "COLLAPSE ARTICLE" : "CONTINUE READING"}
        </button>
      </div>
      <span className="sr-only" aria-live="polite">
        {expanded ? "Article fully expanded. All sections are visible." : "More article content is available."}
      </span>
    </div>
  );
}
