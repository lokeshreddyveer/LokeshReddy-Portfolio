import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import ArticleComments from "@/components/article-comments";
import ArticleShare from "@/components/article-share";
import ArticleReaderCount from "@/components/article-reader-count";
import ArticleLikeButton from "@/components/article-like-button";
import ArticleToc from "@/components/article-toc";
import { ReadingProgress } from "@/components/article-reading-tools";
import { ReddyHoverAction } from "@/components/portfolio-ask";

type ArticleShellProps = {
  slug: string;
  title: string;
  type: string;
  intro: string;
  publishedAt?: string;
  readTimeMinutes: number;
  sections: ReadonlyArray<readonly [string, string]>;
  previous?: { href: string; title: string };
  next?: { href: string; title: string };
  children: React.ReactNode;
  related: ReadonlyArray<{ slug: string; href: string; type: string; title: string; summary: string }>;
};

export default function ArticlePageTemplate({ slug, title, type, intro, publishedAt, readTimeMinutes, sections, previous, next, children, related }: ArticleShellProps) {
  return <article className="note-page shell">
    <a className="note-back" href="/notes"><ArrowLeft aria-hidden="true" />Back to Field Notes</a>
    <header>
      <div className="note-header-row">
        <div><p className="kicker">FIELD NOTE / {type.toUpperCase()}</p><h1>{title}</h1></div>
        <div className="note-header-actions"><ReddyHoverAction scope={title} question={`Explain this article, ${title}, with its key ideas, trade-offs, and what I should inspect next.`} /></div>
      </div>
      <div className="note-hero-grid"><div>
        <div className="note-meta" aria-label="Article metadata">
          <time dateTime={publishedAt}>{publishedAt ? new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date(`${publishedAt}T12:00:00Z`)) : ""}</time>
          <span aria-hidden="true">·</span><span>{readTimeMinutes} min read</span><span aria-hidden="true">·</span><span>Updated {publishedAt ?? ""}</span>
        </div>
        <p className="note-intro">{intro}</p>
        <div className="note-safety"><ShieldCheck aria-hidden="true" />Public-safe engineering note · no client or confidential implementation details</div>
      </div></div>
    </header>
    <div className="note-reading-layout">
      <ArticleToc sections={sections} />
      <div className="note-body">{children}
        <nav className="note-next-nav" aria-label="Article traversal pagination">
          {previous ? <a href={previous.href}><small>← PREV_RECORD // ARCHIVE</small><strong><ArrowLeft size={15} aria-hidden="true" />{previous.title}</strong></a> : <a href="/notes"><small>INDEX // ALL ARTICLES</small><strong>Return to field notes <ArrowLeft size={15} aria-hidden="true" /></strong></a>}
          {next ? <a className="next" href={next.href}><small>NEXT_RECORD // QUEUE →</small><strong>{next.title}<ArrowRight size={15} aria-hidden="true" /></strong></a> : <a className="next" href="/notes"><small>QUEUE // END OF RECORD</small><strong>Browse all field notes <ArrowRight size={15} aria-hidden="true" /></strong></a>}
        </nav>
        <div id="discussion-comments"><ArticleComments slug={slug} /></div>
      </div>
      <aside className="note-rail" aria-label="Article tools and context">
        <div className="note-rail-toolbar">
          <p className="note-rail-label">ARTICLE TOOLS</p>
          <div className="note-rail-actions"><ArticleLikeButton slug={slug} /><ArticleShare title={title} url={`https://lokeshreddy.dev/notes/${slug}`} /><ArticleReaderCount slug={slug} /></div>
          <ReadingProgress />
          <p className="note-rail-progress">READING PROGRESS · <span>SCROLL TO CONTINUE</span></p>
        </div>
        <div className="note-rail-context">
          <p className="note-rail-label">CURRENT NOTE</p>
          <strong>{sections[0]?.[0] ?? "Field note"}</strong>
          <span>{sections.length} sections · {readTimeMinutes} min read</span>
        </div>
      </aside>
    </div>
    <section className="note-action-row" aria-label="Continue exploring">
      <a href="/architecture"><span>01 / SYSTEM VIEW</span><strong>Inspect the architecture <ArrowRight size={16} aria-hidden="true" /></strong><small>Follow a request through retrieval, validation, and audit.</small></a>
      <a href="/projects"><span>02 / EVIDENCE</span><strong>Review the case studies <ArrowRight size={16} aria-hidden="true" /></strong><small>See the engineering decisions and measured outcomes.</small></a>
      <a href="/contact"><span>03 / OPEN CHANNEL</span><strong>Start a conversation <ArrowRight size={16} aria-hidden="true" /></strong><small>Talk through a production GenAI problem.</small></a>
    </section>
    <section className="note-related" aria-labelledby="related-title"><div><p className="kicker">KEEP READING</p><h2 id="related-title">Related field notes</h2></div><div className="note-related-grid">{related.map(item => <a key={item.slug} href={item.href}><span>{item.type}</span><strong>{item.title}</strong><small>{item.summary}</small><ArrowRight size={16} aria-hidden="true" /></a>)}</div></section>
  </article>;
}
