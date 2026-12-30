import type { Metadata } from "next";
import { socialPreviewUrl } from "@/lib/seo";

const homeDescription = "Generative AI Engineer in the United States working on document search, AI agents, testing and security. 11 projects with measured results.";
const homePreview = socialPreviewUrl("/", "Lokesh Reddy V — GenAI Engineering", homeDescription);
import { Fredoka, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { SiteChrome } from "@/components/site-chrome";
import { SiteIntegrations } from "@/components/site-integrations";
import SiteAnalytics from "@/components/site-analytics";

import "./notebook.css";
import "./pages.css";
import "./polish.css";
import PageScene from "@/components/page-scene";

const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-mono" });
const round = Fredoka({ subsets: ["latin"], variable: "--font-round" });

export const metadata: Metadata = {
  title: {
    default: "Lokesh Reddy V | Generative AI Engineer",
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
        alt: "Lokesh Reddy V — GenAI Engineering",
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
    icon: [{ url: "/favicon.ico", sizes: "32x32" }, { url: "/favicon.svg", type: "image/svg+xml" }],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark" as const,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${round.variable}`}>
      <body className="antialiased"><a className="skip-link" href="#main-content">Skip to content</a><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify([
        {"@context":"https://schema.org","@type":"Person","@id":"https://lokeshreddy.dev/#person","name":"Lokesh Reddy V","jobTitle":"Generative AI Engineer","url":"https://lokeshreddy.dev","sameAs":["https://www.linkedin.com/in/lokeshreddy-v/"],"worksFor":{"@type":"Organization","name":"Tata Consultancy Services"},"alumniOf":[{"@type":"CollegeOrUniversity","name":"Campbellsville University"},{"@type":"CollegeOrUniversity","name":"Nottingham Trent University"},{"@type":"CollegeOrUniversity","name":"KL University"}],"knowsAbout":["Retrieval-Augmented Generation","Agentic Systems","LLM Evaluation","LLM Security","Azure OpenAI","Python","FastAPI","LangGraph"]},
        {"@context":"https://schema.org","@type":"WebSite","@id":"https://lokeshreddy.dev/#website","url":"https://lokeshreddy.dev","name":"Lokesh Reddy V — Generative AI Engineering","description":"Projects and career of Lokesh Reddy V, Generative AI Engineer.","publisher":{"@id":"https://lokeshreddy.dev/#person"},"inLanguage":"en-US"}
      ])}}/><SiteIntegrations/><SiteAnalytics/><SiteChrome><PageScene />{children}</SiteChrome></body>
    </html>
  );
}
