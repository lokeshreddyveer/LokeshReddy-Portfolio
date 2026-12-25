import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Chat Privacy Notice | Direct Chat" },
  description: "Privacy notice for Direct Chat, the private User ID messaging service.",
  alternates: { canonical: "/chats/privacy" },
  robots: { index: false, follow: false, nocache: true },
};

export default function ChatPrivacyPage() {
  return <main className="chat-legal-page"><a href="/chats">← Back to chats</a><p className="chat-mark">DIRECT CHAT / PRIVACY</p><h1>Privacy Notice</h1><p>Direct Chat is a private one-to-one messaging service. A conversation can be started only with the other person’s exact User ID.</p><h2>What we store</h2><p>We store your User ID, a salted password hash, consent record, conversations, text messages, reactions, read states, and the attachment records needed to deliver files. Passwords are never stored in plain text.</p><h2>Attachments</h2><p>Before the upload button is enabled, you must agree that pictures, videos, audio, and documents are temporary. Uploaded media is stored privately for conversation participants and is removed from chat storage during the daily 4:00 AM cleanup. Text messages remain until you or a conversation participant deletes them.</p><h2>Notifications</h2><p>If you allow browser notifications, your browser may notify you about chat activity. Message content is not added to analytics or advertising systems. You can disable notifications in your browser or device settings for lokeshreddy.dev.</p><h2>What we do not use</h2><p>We do not use chat content for advertising, public profiles, or a public user directory. This service does not provide end-to-end encryption, so do not share passwords, payment information, credentials, or sensitive personal information.</p><h2>Control and deletion</h2><p>You can delete messages, conversations, or your account. Account deletion removes your chat account and associated conversation data. Blocking prevents new conversations between the two accounts.</p><small>Chat privacy version: 2026-09-24</small></main>;
}
