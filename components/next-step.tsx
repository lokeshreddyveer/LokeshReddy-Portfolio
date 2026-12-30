import { FileText, Mail } from "lucide-react";

/** The way on from a page a recruiter has finished reading. */
export function NextStep() {
  return (
    <section className="shell one-pager next-step">
      <h2>Hiring for this kind of work?</h2>
      <p>
        <a className="button" href="/contact"><Mail size={17} aria-hidden="true" /> Get in touch</a>
        <a className="button outline" href="/resume"><FileText size={17} aria-hidden="true" /> View résumé</a>
      </p>
    </section>
  );
}
