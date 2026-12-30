import { ArrowRight, FileText } from "lucide-react";
import { education, experience } from "@/lib/portfolio";

export default function ExperiencePage() {
  return <main className="experience-page">
    <header className="shell experience-page-head">
      <h1>Where I’ve worked</h1>
      <p>Newest first, with what I did in each role and what I took from it.</p>
      <a className="experience-contact" href="mailto:contact@lokeshreddy.dev">contact@lokeshreddy.dev</a>
    </header>

    <ol className="shell road" aria-label="Professional experience">
      {experience.map((item, index) => <li key={item.company}>
        <article>
          <header>
            <span className="road-logo"><img src={item.logo} alt="" /></span>
            <div>
              <h2>{item.company}</h2>
              <p>{item.role}</p>
            </div>
            <span className="road-when">{item.dates} · {item.location}</span>
          </header>
          <div className="road-body">
            <p>{item.detail}</p>
            <ul>{item.highlights.map((point) => <li key={point}>{point}</li>)}</ul>
            <p className="road-next"><b>What I took from it:</b> {item.transition}</p>
            {index > 0 && index < 3 && <a href={`/projects/${projectsForRole[index - 1]}`} className="experience-band-link">Read a related project <ArrowRight size={16} /></a>}
          </div>
        </article>
      </li>)}
    </ol>

    <section className="shell schools" aria-labelledby="education-title">
      <h2 id="education-title">Education</h2>
      <ul>{education.map(([degree, school, dates, , image]) => <li key={degree}>
        <span className="school-logo"><img src={image} alt="" /></span>
        <h3>{school}</h3>
        <p>{degree}</p>
        <span>{dates}</span>
      </li>)}</ul>
    </section>

    <section className="shell one-pager">
      <h2>Prefer a single document?</h2>
      <a className="button" href="/resume"><FileText size={17} /> View résumé</a>
    </section>
  </main>;
}

const projectsForRole = ["audit-intelligence-platform", "infraspeak"];
