import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Chat Terms | Direct Chat" },
  description: "Terms for using Direct Chat, the private User ID messaging service.",
  alternates: { canonical: "/chats/terms" },
  robots: { index: false, follow: false, nocache: true },
};

export default function ChatTermsPage() {
  return <main className="chat-legal-page"><a href="/chats">← Back to chats</a><p className="chat-mark">DIRECT CHAT / TERMS</p><h1>Chat Terms</h1><p>By creating an account, you agree to use Direct Chat responsibly and contact only people whose exact User IDs you know.</p><h2>Your account</h2><p>Choose a User ID that does not impersonate another person, organization, or service. User IDs are permanent unless the account is deleted. Keep your password safe; password recovery is not available.</p><h2>Temporary attachments</h2><p>Uploading is optional and is blocked until you accept the attachment notice. Pictures, videos, audio, and documents are temporary and are deleted from chat storage during the daily 4:00 AM cleanup. Text messages are not part of this cleanup and remain until deleted.</p><h2>Notifications</h2><p>If you allow browser notifications, your browser may notify you about chat activity. You can disable them at any time in your browser or device notification settings for lokeshreddy.dev.</p><h2>Acceptable use</h2><p>Do not use chats for harassment, threats, fraud, spam, malware, unlawful content, or attempts to bypass access controls. Do not upload files you do not have the right to share.</p><h2>Moderation and security</h2><p>Users can block and report accounts or messages. Only active reports may be reviewed for moderation and safety. This service does not provide end-to-end encryption; do not use it for passwords, payment information, credentials, or sensitive personal information.</p><h2>Deletion and limits</h2><p>You may delete messages, conversations, or your account. Deletion may be permanent and cannot be undone. Uploads are limited to 25 MB per file and supported formats. Rate limits may apply to protect the service from spam and automated abuse.</p><small>Chat terms version: 2026-09-24</small></main>;
}
