// The résumé page serves both the PDF and editable Word versions here.
import { PageHeading } from "@/components/page-heading";
import { ResumeActions } from "@/components/resume-actions";

export default function ResumePage(){return <main className="resume-page"><PageHeading eyebrow="Résumé" title="My résumé" intro="Read it here, or download it as a PDF or Word document."/><section className="shell resume-view"><ResumeActions/><div className="resume-preview-label"><span>Two pages</span><small>Scroll to read</small></div><div className="resume-document-frame" role="region" aria-label="Two-page résumé preview" tabIndex={0}><img src="/resume/preview-page-1.png" alt="Résumé page 1 of 2"/><img src="/resume/preview-page-2.png" alt="Résumé page 2 of 2" loading="lazy"/></div></section></main>}
