import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import results from "@/lib/reddy-eval.json";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/how-i-build/reddy", "How Reddy is tested | Lokesh Reddy V", "The questions this site’s assistant is scored on, what it got right and what had to change.");

const count = (rows: { passed: boolean }[]) => rows.filter((row) => row.passed).length;

const changes = [
  ["Most real questions ended at the contact page", "Canned replies matched a few keywords. Reddy now searches the projects, roles and pages, then answers from what it finds."],
  ["“Classify” missed “classification”", "Word endings are now trimmed the same way in questions and pages."],
  ["Visitors use different words", "Nobody asks about a “release gate”. A few pages now list the everyday phrasing too."],
  ["Silence has to be a feature", "If the best page covers too little of the question, or it asks for something private, Reddy declines."],
] as const;

const sets = [
  ["Working set", "Used while improving the search, so read this score with that in mind.", results.main, results.before.main],
  ["Held back", "Written at the same time and not used for tuning.", results.holdout, results.before.holdout],
] as const;

export default function ReddyTestsPage() {
  return <main className="how-page">
    <PageHeading eyebrow="How I build" title="How Reddy is tested." intro="Reddy should point to a page that answers you, or say it can’t. Both are scored." />

    <section className="shell scoreline">
      {sets.map(([name, note, rows, before]) => <div key={name}>
        <h2>{name}</h2>
        <p><strong>{count(rows)}/{rows.length}</strong> now. Before: {before.passed}/{before.total}{before.total === rows.length ? "" : " on the longer set used then"}.</p>
        <small>{note}</small>
      </div>)}
    </section>

    <section className="shell">
      <p>Last run {results.date}. This checks which page is cited and whether Reddy declines. It does not grade the wording, and {results.main.length + results.holdout.length} questions is a small sample.</p>
      <h2>What was wrong</h2>
      <ol className="rules">{changes.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
    </section>

    {sets.map(([name, , rows]) => <section className="shell" key={name}>
      <h2>{name}: every question</h2>
      <ul className="eval-rows">{rows.map((row) => <li key={row.question} className={row.passed ? "" : "miss"}>
        <span>{row.question}</span>
        <code>{row.expected === "refuse" ? "should decline" : row.expected}</code>
        <b>{row.passed ? "Pass" : "Miss"}</b>
      </li>)}</ul>
    </section>)}

    <p className="shell"><Link href="/how-i-build">Back to How I build</Link></p>
  </main>;
}
