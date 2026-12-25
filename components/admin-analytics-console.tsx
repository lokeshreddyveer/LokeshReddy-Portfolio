"use client";
import { useMemo, useState } from "react";

type EventRow = { id: number; name: string; path: string; label: string | null; createdAt: string };
type ReadRow = { slug: string; count: number };
type LikeRow = { slug: string; createdAt: string };
type CommentRow = { id: number; articleSlug: string; authorName: string; body: string; createdAt: string };
type DemoRow = { id: number; demo: string; mode: string | null; latencyMs: number | null };

const fmt = (n: number) => new Intl.NumberFormat("en-US").format(n);
const dateValue = (value: string) => { const parsed = new Date(value.includes("T") ? value : `${value.replace(" ", "T")}Z`); return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime(); };
const label = (slug: string) => slug.replaceAll("-", " ");

export default function AdminAnalyticsConsole({ events, reads, likes, comments, demos }: { events: EventRow[]; reads: ReadRow[]; likes: LikeRow[]; comments: CommentRow[]; demos: DemoRow[] }) {
  const [range, setRange] = useState(14);
  const [article, setArticle] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const now = Date.now();
  const rangeMs = range * 86400000;
  const currentEvents = useMemo(() => events.filter((event) => now - dateValue(event.createdAt) < rangeMs), [events, now, rangeMs]);
  const priorEvents = useMemo(() => events.filter((event) => { const age = now - dateValue(event.createdAt); return age >= rangeMs && age < rangeMs * 2; }), [events, now, rangeMs]);
  const selectedComments = article === "all" ? comments : comments.filter((comment) => comment.articleSlug === article);
  const selectedLikes = article === "all" ? likes : likes.filter((like) => like.slug === article);
  const selectedReads = article === "all" ? reads.reduce((sum, row) => sum + Number(row.count), 0) : Number(reads.find((row) => row.slug === article)?.count ?? 0);
  const articleOptions = useMemo(() => Array.from(new Set([...reads.map((row) => row.slug), ...likes.map((row) => row.slug), ...comments.map((row) => row.articleSlug)])).sort(), [reads, likes, comments]);
  const reddyAnswers = currentEvents.filter((event) => event.name === "reddy_answer");
  const liveAnswers = reddyAnswers.filter((event) => event.label?.startsWith("live")).length;
  const fallbackAnswers = reddyAnswers.filter((event) => event.label?.startsWith("fallback")).length;
  const latencyValues = reddyAnswers.map((event) => Number(event.label?.match(/\|(\d+)$/)?.[1] ?? 0)).filter(Boolean);
  const avgLatency = latencyValues.length ? Math.round(latencyValues.reduce((sum, value) => sum + value, 0) / latencyValues.length) : 0;
  const currentCount = currentEvents.length;
  const priorCount = priorEvents.length;
  const change = priorCount ? Math.round((currentCount - priorCount) / priorCount * 100) : currentCount ? 100 : 0;
  const anomaly = priorCount > 4 && currentCount > priorCount * 1.75 ? "Traffic is unusually high" : priorCount > 4 && currentCount < priorCount * .35 ? "Engagement is unusually low" : null;
  const exportData = () => {
    setExporting(true);
    const rows = [["timestamp", "event", "path", "label"], ...currentEvents.map((event) => [event.createdAt, event.name, event.path, event.label ?? ""])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const anchor = document.createElement("a"); anchor.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); anchor.download = `admin-events-${range}d.csv`; anchor.click(); URL.revokeObjectURL(anchor.href); setTimeout(() => setExporting(false), 250);
  };
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(currentEvents, null, 2)], { type: "application/json" });
    const href = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = href; anchor.download = `admin-events-${range}d.json`; anchor.click(); URL.revokeObjectURL(href);
  };
  const refresh = () => { setRefreshing(true); window.location.reload(); };
  const bars = Array.from({ length: 14 }, (_, index) => { const dayStart = now - (13 - index) * 86400000; const dayEnd = dayStart + 86400000; return { key: String(dayStart), count: currentEvents.filter((event) => { const time = dateValue(event.createdAt); return time >= dayStart && time < dayEnd; }).length, text: new Date(dayStart).toLocaleDateString("en-US", { month: "short", day: "numeric" }) }; });
  const maxBar = Math.max(1, ...bars.map((bar) => bar.count));
  return <>
    <div className="admin-filterbar"><div className="admin-filter-group"><span>Window</span>{[7, 14, 30, 90].map((days) => <button type="button" key={days} className={range === days ? "selected" : ""} aria-pressed={range === days} onClick={() => setRange(days)}>{days}d</button>)}</div><label className="admin-article-filter">Article<select aria-label="Filter analytics by article" value={article} onChange={(event) => setArticle(event.target.value)}><option value="all">All articles</option>{articleOptions.map((slug) => <option value={slug} key={slug}>{label(slug)}</option>)}</select></label><div className="admin-filter-actions"><button type="button" onClick={refresh} disabled={refreshing}>{refreshing ? "Refreshing…" : "↻ Refresh"}</button><button type="button" onClick={exportData} disabled={exporting || !currentEvents.length}>{exporting ? "Exporting…" : "↓ Export CSV"}</button><button type="button" onClick={exportJson} disabled={!currentEvents.length}>↓ Export JSON</button></div></div>
    {anomaly && <div className="admin-alert" role="status"><span>!</span><div><strong>{anomaly}</strong><small>Compared with the previous {range}-day period. Check the activity trace before making decisions.</small></div></div>}
    <div className="admin-comparison"><span>Period comparison</span><strong>{change >= 0 ? "+" : ""}{change}%</strong><small>{fmt(currentCount)} events this period · {fmt(priorCount)} previous period</small></div>
    <div className="admin-trend admin-trend-enhanced" aria-label={`Site event activity over the last ${range} days`}>{bars.map((bar) => <div className="admin-trend-col" key={bar.key} title={`${bar.text}: ${bar.count} events`}><i style={{ height: `${Math.max(8, bar.count / maxBar * 100)}%` }} /><small>{bar.text}</small></div>)}</div>
    <article className="admin-drilldown"><div className="admin-panel-head"><div><p className="admin-overline">ARTICLE DRILL-DOWN</p><h2>{article === "all" ? "Portfolio engagement" : label(article)}</h2></div><span className="admin-panel-total">{fmt(selectedReads)} readers</span></div><div className="admin-drill-metrics"><div><span>Readers</span><strong>{fmt(selectedReads)}</strong></div><div><span>Likes</span><strong>{fmt(selectedLikes.length)}</strong></div><div><span>Comments</span><strong>{fmt(selectedComments.length)}</strong></div><div><span>Shares</span><strong>{fmt(currentEvents.filter((event) => event.name === "article_share" && (article === "all" || event.label === article)).length)}</strong></div></div></article>
    <article className="admin-observability"><div><p className="admin-overline">REDDY OBSERVABILITY</p><h2>Assistant quality signals</h2></div><div className="admin-observe-grid"><div><span>Live answers</span><strong>{fmt(liveAnswers)}</strong></div><div><span>Fallback answers</span><strong>{fmt(fallbackAnswers)}</strong></div><div><span>Avg latency</span><strong>{avgLatency ? `${avgLatency}ms` : "—"}</strong></div></div></article>
    <article className="admin-audit"><div className="admin-panel-head"><div><p className="admin-overline">AUDIT STREAM</p><h2>Recent administrative activity</h2></div><span className="admin-panel-total">Owner-only</span></div>{events.filter((event) => event.name.startsWith("admin_")).slice(0, 8).length ? <ol className="admin-rank-list">{events.filter((event) => event.name.startsWith("admin_")).slice(0, 8).map((event) => <li key={event.id}><span className="admin-rank">{event.name.replace("admin_", "")}</span><span>{event.path}</span><strong>{event.createdAt.slice(0, 16).replace("T", " ")}</strong></li>)}</ol> : <p className="admin-empty">Administrative events will appear after the next sign-in or moderation action.</p>}</article>
    {article !== "all" && <p className="admin-filter-note">Showing the selected article across the loaded database records. Change the article above to compare another note.</p>}
  </>;
}
