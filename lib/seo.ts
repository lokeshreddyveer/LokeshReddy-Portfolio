import type { Metadata } from "next";

const origin = "https://lokeshreddy.dev";

export function socialPreviewUrl(path: string, title: string, description: string): string {
  const params = new URLSearchParams({ path, title, description });
  return `${origin}/og/page?${params.toString()}`;
}

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = `${origin}${path}`;
  const image = socialPreviewUrl(path, title, description);
  return {
    // Existing callers provide their complete public title. Keep it exact while
    // the root title template supplies a sensible fallback for new routes.
    title: { absolute: title },
    description,
    applicationName: "Lokesh Reddy V",
    authors: [{ name: "Lokesh Reddy V", url: origin }],
    creator: "Lokesh Reddy V",
    publisher: "Lokesh Reddy V",
    keywords: [
      "Generative AI Engineer",
      "RAG systems",
      "AI agents",
      "LLM security",
      "LLM evaluation",
      "Azure OpenAI",
      "retrieval augmented generation",
    ],
    category: "technology",
    formatDetection: { telephone: false },
    metadataBase: new URL(origin),
    alternates: { canonical: path },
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
      title,
      description,
      url,
      type: "website",
      siteName: "Lokesh Reddy V — Generative AI Engineering",
      locale: "en_US",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
