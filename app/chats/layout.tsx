import type { Metadata } from "next";
import "./chats.css";

export const metadata: Metadata = {
  title: { absolute: "Direct Chat" },
  description: "Private one-to-one conversations by User ID.",
  applicationName: "Direct Chat",
  alternates: { canonical: "/chats" },
  robots: {
    index: true,
    follow: true,
    maxSnippet: -1,
    maxImagePreview: "large",
    maxVideoPreview: -1,
  },
  openGraph: {
    title: "Direct Chat",
    description: "Private one-to-one conversations by User ID.",
    url: "https://lokeshreddy.dev/chats",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Direct Chat",
    description: "Private one-to-one conversations by User ID.",
  },
  icons: { icon: "/chats-favicon.svg", shortcut: "/chats-favicon.svg" },
};

export default function ChatsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Direct Chat",
    url: "https://lokeshreddy.dev/chats",
    description: "Private one-to-one conversations by User ID.",
    applicationCategory: "CommunicationApplication",
    operatingSystem: "Web",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    inLanguage: "en-US",
  };

  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />{children}</>;
}
