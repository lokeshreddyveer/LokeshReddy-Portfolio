import type { Metadata } from "next";
import { socialPreviewUrl } from "@/lib/seo";

const homeDescription = "Lokesh Reddy V builds production GenAI systems and independent native apps. Explore RAG, agents, LLM security, StreamSetu, and BrowserSetu.";
const homePreview = socialPreviewUrl("/", "Lokesh Reddy V — GenAI Engineering & Independent Apps", homeDescription);
import { SiteChrome } from "@/components/site-chrome";
import { SiteIntegrations } from "@/components/site-integrations";
import SiteAnalytics from "@/components/site-analytics";
import "./site-base.css";
import "./site-frame.css";

export const metadata: Metadata = {
  title: {
    default: "Lokesh Reddy V | Generative AI Engineer — RAG, Agentic Systems & LLM Evaluation",
    template: "%s | Lokesh Reddy V",
  },
  description: homeDescription,
  applicationName: "Lokesh Reddy V",
  authors: [{ name: "Lokesh Reddy V", url: "https://lokeshreddy.dev" }],
  creator: "Lokesh Reddy V",
  publisher: "Lokesh Reddy V",
  keywords: [
    "Generative AI Engineer",
    "RAG systems",
    "AI agents",
    "LLM security",
    "agentic systems",
    "LLM evaluation",
    "Azure OpenAI",
  ],
  category: "technology",
  formatDetection: { telephone: false },
  metadataBase: new URL("https://lokeshreddy.dev"),
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Lokesh Reddy V | Generative AI Engineer",
    description: homeDescription,
    type: "website",
    url: "https://lokeshreddy.dev",
    siteName: "Lokesh Reddy V — Generative AI Engineering",
    locale: "en_US",
    images: [
      {
        url: homePreview,
        width: 1200,
        height: 630,
        alt: "Lokesh Reddy V — GenAI Engineering & Independent Apps",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lokesh Reddy V | Generative AI Engineer",
    description: homeDescription,
    images: [homePreview],
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : undefined,
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{__html:`document.documentElement.dataset.theme='dark'`}} /></head>
      <body className="antialiased"><a className="skip-link" href="#main-content">Skip to content</a><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify([
        {"@context":"https://schema.org","@type":"Person","@id":"https://lokeshreddy.dev/#person","name":"Lokesh Reddy V","jobTitle":"Generative AI Engineer","url":"https://lokeshreddy.dev","knowsAbout":["Retrieval-Augmented Generation","Agentic Systems","LLM Evaluation","LLM Security","Azure OpenAI","Python","FastAPI","LangGraph"]},
        {"@context":"https://schema.org","@type":"WebSite","@id":"https://lokeshreddy.dev/#website","url":"https://lokeshreddy.dev","name":"Lokesh Reddy V — Generative AI Engineering","description":"Production RAG pipelines, agentic systems, evaluation infrastructure, and LLM security controls.","publisher":{"@id":"https://lokeshreddy.dev/#person"},"inLanguage":"en-US"}
      ])}}/><SiteIntegrations/><SiteAnalytics/><SiteChrome>{children}</SiteChrome></body>
    </html>
  );
}
