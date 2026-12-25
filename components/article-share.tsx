"use client";

import { Check, Link2, Share2, Share as ShareIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function BrandIcon({ kind }: { kind: "linkedin" | "x" | "facebook" | "whatsapp" | "email" }) {
  return <img className="article-share-brand-icon" src={`/social-icons/${kind}.svg`} alt={`${kind} share icon`} aria-hidden="true" />;
}

export default function ArticleShare({ title, url }: { title: string; url: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      const fallback = document.createElement("textarea");
      fallback.value = url;
      fallback.setAttribute("readonly", "true");
      fallback.style.position = "fixed";
      fallback.style.opacity = "0";
      document.body.appendChild(fallback);
      fallback.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      } finally {
        fallback.remove();
      }
    }
  };

  const nativeShare = async () => {
    if (!("share" in navigator)) {
      await copyLink();
      return;
    }
    try {
        await navigator.share({ title, url });
        setOpen(false);
    } catch {
      // A dismissed native share sheet is not an error.
    }
  };

  const closeAfterClick = () => {
    // Let the anchor's default navigation happen before React removes the menu.
    window.setTimeout(() => setOpen(false), 150);
  };

  return (
    <div className="article-share" ref={rootRef}>
      <button data-track="article_share" data-visible-share="true" className="article-share-trigger" type="button" aria-label="Share this article" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(value => !value)}>
        <Share2 size={15} /> <span>Share</span>
      </button>
      <div className={`article-share-menu ${open ? "is-open" : ""}`} role="menu" aria-label="Share this article" aria-hidden={!open}>
        <a role="menuitem" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`} onClick={closeAfterClick} aria-label="Share on LinkedIn" title="LinkedIn"><BrandIcon kind="linkedin" /></a>
        <a role="menuitem" href={`https://x.com/intent/post?url=${encodedUrl}&text=${encodedTitle}`} onClick={closeAfterClick} aria-label="Share on X" title="X"><BrandIcon kind="x" /></a>
        <a role="menuitem" href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} onClick={closeAfterClick} aria-label="Share on Facebook" title="Facebook"><BrandIcon kind="facebook" /></a>
        <a role="menuitem" href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`} onClick={closeAfterClick} aria-label="Share on WhatsApp" title="WhatsApp"><BrandIcon kind="whatsapp" /></a>
        <a role="menuitem" href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`} onClick={closeAfterClick} aria-label="Share by email" title="Email"><BrandIcon kind="email" /></a>
        <button role="menuitem" type="button" onClick={copyLink} aria-label="Copy article link" title={copied ? "Copied" : "Copy link"}>{copied ? <Check size={16} /> : <Link2 size={16} />}</button>
        <button role="menuitem" type="button" className="article-share-native" onClick={nativeShare} aria-label="Share using device" title="More sharing options"><ShareIcon size={16} /></button>
      </div>
    </div>
  );
}
