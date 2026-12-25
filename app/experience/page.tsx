import { ArrowRight, FileText } from "lucide-react";
import { education, experience } from "@/lib/portfolio";

const experienceForPage = experience.map((item, index) =>
  index === 1 ? { ...item, company: "KPMG", mark: "KPMG", logo: "/company-logos/kpmg.svg" } : item,
);

export default function ExperiencePage() {
  return <main className="experience-page">
    <header className="shell experience-page-head">
      <span className="experience-ghost-year" aria-hidden="true">2026</span>
      <a className="experience-contact" href="mailto:contact@lokeshreddy.dev">contact@lokeshreddy.dev <span>|</span> contact</a>
      <p>EXPERIENCE / EDUCATION</p>
    </header>

    <section className="shell experience-bands" aria-label="Professional experience">
      {experienceForPage.map((item, index) => <article className="experience-band" key={item.company}>
        <div className="experience-band-date">{item.dates}</div>
        <div className="experience-band-content">
          <h2>{item.company}</h2>
          <p className="experience-band-role">{item.role}</p>
          <p className="experience-band-detail">{item.detail}</p>
          <p className="experience-band-progression"><span>PROGRESSION</span>{item.transition}</p>
          <ul>{item.highlights.map((point) => <li key={point}>{point}</li>)}</ul>
          {index > 0 && index < 3 && <a href={`/projects/${projectsForRole[index - 1]}`} className="experience-band-link">Related case study <ArrowRight size={15} /></a>}
        </div>
        <div className="experience-band-media">
          {item.logo ? <img src={item.logo} alt={`${item.company} mark`} /> : <span aria-hidden="true">{item.mark}</span>}
        </div>
      </article>)}
    </section>

    <section className="shell experience-education">
      <div className="experience-section-rule"><span>EDUCATION</span></div>
      <div className="experience-education-list">{education.map(([degree, school, dates, _mark, image]) => <article key={degree}>
        <div className="experience-education-main">
          <img src={image} alt={`${school} mark`} />
          <div><h2>{school}</h2><p>{degree}</p></div>
        </div>
        <span className="experience-education-leader" aria-hidden="true">· · · · ·</span>
        <span>{dates}</span>
      </article>)}</div>
    </section>

    <section className="shell experience-resume">
      <div><p>RECRUITER VERSION</p><h2>Prefer the concise record?</h2></div>
      <span className="experience-band-link paused-action" aria-label="Résumé currently paused"><FileText size={17} /> Résumé currently paused</span>
    </section>
  </main>;
}

const projectsForRole = ["audit-intelligence-platform", "infraspeak"];
