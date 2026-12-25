import { FileCheck2 } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { pageMetadata } from "@/lib/seo";
import "../terms.css";

export const metadata = pageMetadata("/terms", "Terms of Use | Lokesh Reddy V", "Terms for using Lokesh Reddy V's public engineering portfolio, synthetic demonstrations, public comments, and optional Direct Chat service.");

export default function TermsPage() {
  return <main>
    <PageHeading eyebrow="LEGAL / TERMS" title="Terms of Use" intro="Terms for using this personal engineering portfolio and optional Direct Chat service. Last updated September 24, 2026." />
    <section className="shell legal-page">
      <article>
        <h2>Purpose</h2>
        <p>This site presents professional background, engineering approaches, and interactive demonstrations for informational and recruitment purposes. By using the portfolio, you agree to these terms. Direct Chat is additionally governed by the <a href="/chats/terms">Chat Terms</a> and <a href="/chats/privacy">Chat Privacy Notice</a>.</p>

        <h2>Demonstrations and accuracy</h2>
        <p>Interactive labs, traces, scores, documents, request identifiers, dashboards, and architecture views are illustrative. Unless expressly identified as a verified career metric, demonstration data is synthetic and should not be interpreted as live production telemetry or a promise of future performance.</p>

        <h2>Reader counts and analytics</h2>
        <p>Article reader counts are aggregate counters. A page load or refresh may increment the count, and the count is not a measure of unique people or verified readership. Optional analytics events are used only to understand which public pages and interactions are useful; they do not create an account or grant access to private information.</p>

        <h2>Likes and comments</h2>
        <p>Articles may include a Like control and a public comment thread. A Like is a voluntary, anonymous signal and may be recorded once per article per browser session window; the same browser may like again after the one-hour cooldown. Comments are posted immediately, must not contain unlawful, abusive, deceptive, or confidential material, and may be removed by the site owner. By posting, you grant permission for the submitted name and comment to be displayed with the article.</p>

        <h2>Direct Chat</h2>
        <p>Direct Chat is an optional private one-to-one messaging service. You are responsible for protecting your User ID and password and for the content you send. The service does not provide end-to-end encryption and must not be used for credentials, payment information, confidential business material, regulated information, or emergency communication.</p>
        <p>Uploaded pictures, videos, audio, and documents are temporary and are removed during the daily 4:00 AM cleanup. Text messages remain until deleted by a participant or through account/conversation deletion. Account deletion may be permanent. Service limits, rate limits, attachment limits, moderation review, and provider outages may affect availability.</p>

        <h2>No professional advice</h2>
        <p>Content is not legal, financial, compliance, cybersecurity, investment, or other professional advice. Architecture patterns must be evaluated against the requirements and risk profile of the system in which they may be used.</p>

        <h2>Confidentiality and affiliations</h2>
        <p>This portfolio is personal. Opinions and demonstrations are the author’s own and do not represent an employer, customer, university, or other organization. The site does not intentionally disclose client-confidential information, proprietary source code, internal prompts, production data, or non-public architecture.</p>

        <h2>Acceptable use</h2>
        <p>You may view, link to, and evaluate the site for legitimate professional purposes. You may not attempt to disrupt the service, bypass access controls, probe for secrets, impersonate the author, misrepresent portfolio content, or use automated activity that materially degrades availability. You may not use Direct Chat for harassment, threats, fraud, spam, malware, unlawful content, unauthorized surveillance, or attempts to access another user’s account or files. Do not upload content you do not have the right to share.</p>

        <h2>Intellectual property</h2>
        <p>Original site copy, design, demonstrations, and presentation are protected by applicable intellectual-property laws. Technology names, logos, and third-party marks belong to their respective owners. Viewing this site does not grant a license to reuse its original content beyond ordinary personal evaluation, quotation, and linking permitted by law.</p>

        <h2>Third-party services</h2>
        <p>External links, social-share destinations, email actions, analytics, hosting, database storage, and Reddy messages may involve services outside this site. Reddy messages may be processed by the configured AI provider through the site’s server route. Do not submit confidential or regulated information. Provider availability, security, content, retention, and terms are controlled by their respective providers.</p>

        <h2>User content and moderation</h2>
        <p>You retain ownership of content you submit. You grant the site a limited permission to store, transmit, display, and moderate that content as needed to operate the relevant feature. Public comments may be displayed with the name you provide; Direct Chat messages are intended for the conversation participants. The site owner may remove comments, messages, accounts, files, or other content when necessary for safety, abuse prevention, legal compliance, or service operation.</p>

        <h2>Assistant responses</h2>
        <p>Reddy is an informational guide, not a source of legal, financial, employment, security, or other professional advice. Responses can be incomplete or wrong; verify important claims against the linked portfolio pages and contact Lokesh directly for clarification.</p>

        <h2>Availability and warranties</h2>
        <p>The site is provided “as is” and “as available.” No guarantee is made that it will always be uninterrupted, error-free, or suitable for a particular purpose. Features may be changed, suspended, or removed.</p>

        <h2>Limitation of liability</h2>
        <p>To the maximum extent permitted by applicable law, the site owner is not liable for indirect, incidental, consequential, or special loss arising from reliance on the site, use of its demonstrations, or use of third-party links.</p>

        <h2>Security reports</h2>
        <p>Potential security issues should be reported privately through the <a href="/contact">Contact page</a>. Do not test against real user data, attempt denial-of-service activity, or include real personal or confidential information in a report.</p>

        <h2>Changes</h2>
        <p>These terms may be updated as the portfolio evolves. Continued use after an update means the current terms apply to that use.</p>

        <h2>Contact</h2>
        <p>Questions about these terms can be sent through the <a href="/contact">Contact page</a>.</p>
      </article>
      <aside><FileCheck2/><p>Public portfolio content, synthetic engineering demonstrations, optional Direct Chat, and no implied organizational endorsement.</p><a href="/privacy" className="text-link">Read Privacy Notice</a></aside>
    </section>
  </main>;
}
