"use client";

import { useEffect, useState } from "react";

const handPoint = (value: number, length: number) => {
  const angle = (value / 60) * Math.PI * 2 - Math.PI / 2;
  return { x: 100 + Math.cos(angle) * length, y: 100 + Math.sin(angle) * length };
};

export default function NotesClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);
  const hours = now ? (now.getHours() % 12) * 5 + now.getMinutes() / 12 : 0;
  const minutes = now ? now.getMinutes() + now.getSeconds() / 60 : 0;
  const seconds = now ? now.getSeconds() : 0;
  const hour = handPoint(hours, 31);
  const minute = handPoint(minutes, 49);
  const second = handPoint(seconds, 60);
  const label = now ? now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "Local time";
  return <time className="notes-clock" dateTime={now?.toISOString()} aria-label={`Local time ${label}`}>
    <svg viewBox="0 0 200 200" role="img" aria-hidden="true">
      <circle className="notes-clock-face" cx="100" cy="100" r="96" />
      <g className="notes-clock-ticks">{Array.from({ length: 60 }, (_, i) => <line key={i} x1="100" y1={i % 5 === 0 ? 13 : 17} x2="100" y2={i % 5 === 0 ? 23 : 21} transform={`rotate(${i * 6} 100 100)`}/>)}</g>
      <g className="notes-clock-labels"><text x="100" y="43" textAnchor="middle">12</text><text x="158" y="105" textAnchor="middle">3</text><text x="100" y="169" textAnchor="middle">6</text><text x="42" y="105" textAnchor="middle">9</text></g>
      <line className="notes-clock-hour" x1="100" y1="100" x2={hour.x} y2={hour.y}/><line className="notes-clock-minute" x1="100" y1="100" x2={minute.x} y2={minute.y}/><line className="notes-clock-second" x1="100" y1="100" x2={second.x} y2={second.y}/><circle className="notes-clock-inner" cx="100" cy="100" r="5" />
    </svg>
  </time>;
}
