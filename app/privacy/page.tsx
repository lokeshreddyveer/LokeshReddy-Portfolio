import { Mail } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { pageMetadata } from "@/lib/seo";
import "../privacy.css";

export const metadata = pageMetadata("/privacy", "Privacy Notice | Lokesh Reddy V", "How the portfolio handles portfolio analytics, comments, direct chat accounts, temporary attachments, AI requests, external links, and visitor privacy.");

export default function PrivacyPage() {
  return <main>
    <PageHeading eyebrow="LEGAL / PRIVACY" title="Privacy Notice" intro="A plain-language explanation of what this portfolio and Direct Chat do—and do not—collect. Last updated September 24, 2026." />
    <section className="shell legal-page">
      <article>
        <h2>Summary</h2>
        <p>This is a personal professional portfolio with an optional one-to-one Direct Chat service. The portfolio can be browsed without an account and does not contain advertising. Direct Chat requires a separate account and has its own <a href="/chats/privacy">Chat Privacy Notice</a> and <a href="/chats/terms">Chat Terms</a>.</p>

        <h2>Information you provide</h2>
        <p>The contact page can open your email application or a professional profile. If you choose the email action, your email application—not this website—prepares the message. Any information you send is handled by your email provider and the recipient’s email provider under their respective privacy terms.</p>

        <h2>Portfolio assistant and interactive labs</h2>
        <p>Reddy is a browser-based portfolio assistant. When you send a message, the selected conversation history, current page path, language, and audience mode are sent to the site’s server route so an AI provider can generate a response. The assistant is instructed to use public portfolio information; do not enter confidential, financial, health, employment, or other sensitive personal information.</p>

        <h2>Direct Chat</h2>
        <p>Direct Chat stores the User ID you choose, a salted password hash, consent records, active-session data, conversations, text messages, reactions, read states, and the attachment records needed to deliver files. Passwords are not stored in plain text. Direct Chat is not end-to-end encrypted and is not designed for passwords, payment information, credentials, regulated data, or other sensitive information.</p>
        <p>Pictures, videos, audio, and documents are optional temporary attachments. They are stored privately for conversation participants and removed from chat storage during the daily 4:00 AM cleanup. Text messages remain until a participant deletes them or the account/conversation is deleted. Account deletion removes the chat account and associated conversation data, subject to provider backup or security-log retention.</p>

        <h2>Technical data</h2>
        <p>The hosting provider may process routine request data needed to deliver and secure the site, such as an IP address, browser information, requested URL, timestamps, and security events. The site stores aggregate reader, like, comment, and share signals per article. Likes use a random browser token and are rate-limited to one like per article per hour; the token is not tied to a name or email. Optional analytics integrations may be enabled for site improvement: Microsoft Clarity for masked interaction recordings and Google Analytics for aggregated traffic measurement. When enabled, the portfolio records limited events such as opening a note, sharing an article, using a lab, or visiting a page; it does not intentionally send article text, prompts, form contents, chat content, uploaded files, or confidential data to analytics systems.</p>

        <h2>Cookies and local storage</h2>
        <p>The portfolio does not use advertising trackers or sell targeted audiences. If analytics is enabled, the relevant provider may set or read measurement identifiers according to its own privacy terms. Theme preference, Reddy’s recent conversation, article-search state, and the anonymous like cooldown token may be stored locally or in a first-party browser cookie so the interface can persist between visits. Direct Chat uses necessary session cookies to keep a signed-in account active. You can clear portfolio data through your browser’s site-storage controls; Direct Chat account and message deletion must be performed through the service.</p>

        <h2>External links and downloads</h2>
        <p>Links to professional-profile, email, and other third-party destinations are governed by those services’ privacy practices. The Resources page may display public LinkedIn posts through LinkedIn’s official embed; loading an embedded post can cause LinkedIn to receive request, browser, and device information under LinkedIn’s own privacy and cookie terms. Resume downloads are served as a static file from this site.</p>

        <h2>Data sharing and retention</h2>
        <p>This website does not sell personal information. Article reads, likes, shares, and comments are maintained in the site database for portfolio measurement and discussion. Comment names and messages are public; optional email addresses are stored only to support moderation and are never displayed. The site owner may remove comments. Direct Chat messages remain private to conversation participants within the service, while active reports may be reviewed for moderation and safety. Server logs and provider-side analytics are governed by the hosting or analytics provider’s retention settings and terms. Email correspondence you voluntarily send may be retained as reasonably necessary to respond and maintain professional records.</p>

        <h2>Your choices and requests</h2>
        <p>You may browse without using the assistant, downloading the resume, opening external links, or sending email. You can disable JavaScript, although interactive demonstrations will not function. You may request correction or deletion of a public comment, ask questions about information associated with a contact interaction, or delete your Direct Chat account through the service. Requests can be made through the <a href="/contact">Contact page</a>; reasonable verification may be required before account-related action.</p>

        <h2>Security reporting</h2>
        <p>If you believe the site or Direct Chat has a security issue, please report it privately through the <a href="/contact">Contact page</a>. Do not include passwords, payment information, confidential documents, or exploit payloads containing real personal data.</p>

        <h2>Changes</h2>
        <p>This notice may be updated when the site’s features or data practices change. The updated date at the top will identify the current version.</p>

        <h2>Contact</h2>
        <p>Questions about this notice can be sent through the <a href="/contact">Contact page</a>.</p>
      </article>
      <aside><Mail/><p>No advertising. Portfolio browsing does not require an account. Direct Chat is a separate optional service with separate account, message, and attachment handling.</p><a href="/terms" className="text-link">Read Terms of Use</a></aside>
    </section>
  </main>;
}
