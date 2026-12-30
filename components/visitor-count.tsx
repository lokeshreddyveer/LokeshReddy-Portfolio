"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// Each page counts once per browser tab, after two seconds on screen (most
// crawlers leave sooner), so a refresh or a return to the same page adds nothing.
const COUNTED = "counted-pages";

function counted(): string[] {
  try {
    return JSON.parse(sessionStorage.getItem(COUNTED) ?? "[]") as string[];
  } catch {
    return [];
  }
}

export default function VisitorCount() {
  const path = usePathname();
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const ask = (method: "GET" | "POST") =>
      fetch("/api/visitors", { method })
        .then((response) => response.json())
        .then((data: { count: number | null }) => setCount(data.count))
        .catch(() => { /* the footer simply leaves the number out */ });

    void ask("GET");
    if (counted().includes(path)) return;

    let timer: number | undefined;
    const wait = () => {
      window.clearTimeout(timer);
      if (document.visibilityState !== "visible") return;
      timer = window.setTimeout(() => {
        document.removeEventListener("visibilitychange", wait);
        try { sessionStorage.setItem(COUNTED, JSON.stringify([...counted(), path].slice(-300))); } catch { /* blocked storage */ }
        void ask("POST");
      }, 2000);
    };
    document.addEventListener("visibilitychange", wait);
    wait();
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", wait);
    };
  }, [path]);

  if (count === null) return null;
  return <small className="visitor-count">Visitor count: {count.toLocaleString("en-US")}</small>;
}
