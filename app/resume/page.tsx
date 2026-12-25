// The résumé page serves both the PDF and editable Word versions here.
import { PageHeading } from "@/components/page-heading";
import { ResumeActions } from "@/components/resume-actions";

export default function ResumePage(){return <main className="resume-page"><PageHeading eyebrow="RECRUITER RESUME" title="Experience, skills, and selected impact." intro="Preview the current résumé, open it in a dedicated tab, download the PDF or editable Word version, or print directly."/><section className="shell resume-view"><ResumeActions/><div className="resume-preview-label"><span>Current recruiter version</span><small>Scroll inside the preview · PDF · DOCX available</small></div><div className="resume-document-frame" role="region" aria-label="Two-page résumé preview" tabIndex={0}><img src="/resume/preview-page-1.png" alt="Résumé page 1 of 2"/><img src="/resume/preview-page-2.png" alt="Résumé page 2 of 2" loading="lazy"/></div></section></main>}
