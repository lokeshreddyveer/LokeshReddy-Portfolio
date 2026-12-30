import { Mail } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/privacy", "Privacy Notice | Lokesh Reddy V", "How the portfolio handles portfolio analytics, assistant requests, external links, and visitor privacy.");

export default function PrivacyPage() {
  return <main>
    <PageHeading eyebrow="LEGAL / PRIVACY" title="Privacy Notice" intro="A plain-language explanation of what this portfolio does—and does not—collect. Last updated December 28, 2026." />
    <section className="shell legal-page">
      <article>
        <h2>Summary</h2>
        <p>This is a personal professional portfolio. It has no accounts, no record of who visits, and no advertising.</p>

        <h2>Information you provide</h2>
        <p>The contact page can open your email application or a professional profile. If you choose the email action, your email application—not this website—prepares the message. Any information you send is handled by your email provider and the recipient’s email provider under their respective privacy terms.</p>

        <h2>Reddy and the demos</h2>
        <p>Reddy is the assistant on this site. When you send a message, the selected conversation history, current page path, language, and audience mode are sent to the site’s server route which may pass them to an AI provider to generate a response. The assistant is instructed to use public portfolio information; do not enter confidential, financial, health, employment, or other sensitive personal information.</p>

        <h2>Visitor count</h2>
        <p>The footer shows a single running total that goes up by one for each page read. Your browser tab remembers which pages it has already added, so a refresh is not counted again. Nothing about you is stored with the number.</p>

        <h2>Technical data</h2>
        <p>The hosting provider may process routine request data needed to deliver and secure the site, such as an IP address, browser information, requested URL, timestamps, and security events. Optional analytics integrations may be enabled for site improvement: Microsoft Clarity for masked interaction recordings and Google Analytics for aggregated traffic measurement. When enabled, the portfolio records limited events such as using a demo or visiting a page; it does not intentionally send prompts, form contents, or confidential data to analytics systems.</p>

        <h2>Cookies and local storage</h2>
        <p>The portfolio does not use advertising trackers or sell targeted audiences. If analytics is enabled, the relevant provider may set or read measurement identifiers according to its own privacy terms. Reddy’s recent conversation and your display choices may be stored locally so the interface can persist between visits. You can clear portfolio data through your browser’s site-storage controls.</p>

        <h2>External links and downloads</h2>
        <p>Links to professional-profile, email, and other third-party destinations are governed by those services’ privacy practices. Résumé downloads are served as static files from this site. A single running total goes up when a résumé is downloaded, at most once per browser tab. Nothing about you is stored with the number.</p>

        <h2>Data sharing and retention</h2>
        <p>This website does not sell personal information. Server logs and provider-side analytics are governed by the hosting or analytics provider’s retention settings and terms. Email correspondence you voluntarily send may be retained as reasonably necessary to respond and maintain professional records.</p>

        <h2>Your choices and requests</h2>
        <p>You may browse without using the assistant, downloading the resume, opening external links, or sending email. You can disable JavaScript, although the demos will not function. You may ask questions about, or request deletion of, information associated with a contact interaction. Requests can be made through the <a href="/contact">Contact page</a>.</p>

        <h2>Security reporting</h2>
        <p>If you believe the site has a security issue, please report it privately through the <a href="/contact">Contact page</a>. Do not include passwords, payment information, confidential documents, or exploit payloads containing real personal data.</p>

        <h2>Changes</h2>
        <p>This notice may be updated when the site’s features or data practices change. The updated date at the top will identify the current version.</p>

        <h2>Contact</h2>
        <p>Questions about this notice can be sent through the <a href="/contact">Contact page</a>.</p>
      </article>
      <aside><Mail/><p>No advertising and no accounts.</p><a href="/terms" className="text-link">Read Terms of Use</a></aside>
    </section>
  </main>;
}
