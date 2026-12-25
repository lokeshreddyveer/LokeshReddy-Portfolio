"use client";

import { BookOpen } from "lucide-react";
import { useEffect, useState } from "react";

export default function ArticleToc({ sections }: { sections: ReadonlyArray<readonly [string, string]> }) {
  const [active, setActive] = useState("note-section-1");

  useEffect(() => {
    const headings = sections.map((_, index) => document.getElementById(`note-section-${index + 1}`)).filter(Boolean) as HTMLElement[];
    if (!headings.length) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]?.target.id) setActive(visible[0].target.id);
    }, { rootMargin: "-15% 0px -65% 0px", threshold: [0, 1] });
    headings.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, [sections]);

  return <aside className="note-outline" aria-label="In this note">
    <div className="note-outline-label"><BookOpen size={14} aria-hidden="true" /> In this note</div>
    {sections.map(([heading], index) => {
      const id = `note-section-${index + 1}`;
      const requestSection = (event: React.MouseEvent<HTMLAnchorElement>) => {
        const target = document.getElementById(id);
        if (!target?.closest(".article-continue.is-collapsed")) return;
        event.preventDefault();
        window.dispatchEvent(new CustomEvent("article_section_requested", { detail: { id } }));
      };
      return <a key={heading} href={`#${id}`} onClick={requestSection} className={active === id ? "is-active" : ""} aria-current={active === id ? "location" : undefined}>
        <span>{String(index + 1).padStart(2, "0")}</span>{heading}
      </a>;
    })}
  </aside>;
}
