import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // the app pages live on reddyapps.app now
    const destination = "https://reddyapps.app/apps";
    return [
      { source: "/apps", destination, permanent: true },
      // pages folded into fewer ones
      ...["/architecture", "/security", "/security/detail", "/standards"].map((source) => ({ source, destination: "/how-i-build", permanent: true })),
      ...["/resources", "/notes", "/notes/:path*", "/og/notes/:path*"].map((source) => ({ source, destination: "/", permanent: true })),
      { source: "/studio", destination: "/projects", permanent: true },
      { source: "/lab/:path*", destination: "/how-i-build", permanent: true },
      { source: "/apps/:path*", destination, permanent: true },
    ];
  },
  async headers() {
    // Local development runs on HTTP; production-only security headers prevent
    // the preview client runtime from attaching event handlers.
    if (process.env.NODE_ENV !== "production") return [];
    return [{
      source: "/(.*)",
      headers: [
        // only the hosted site has HTTPS; Safari would otherwise refuse local http
        ...(process.env.VERCEL ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }] : []),
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        { key: "Cross-Origin-Resource-Policy", value: "same-site" },
        { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
      ],
    }, {
      // the vercel.app copy of the site should not show up in search
      source: "/(.*)",
      has: [{ type: "host", value: ".*\\.vercel\\.app" }],
      headers: [{ key: "X-Robots-Tag", value: "noindex" }],
    }, {
      // the résumé carries a phone number: keep the files downloadable but out of search
      source: "/resume/:file+",
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noimageindex" }],
    }, {
      source: "/social-icons/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    }];
  },
};

export default nextConfig;
