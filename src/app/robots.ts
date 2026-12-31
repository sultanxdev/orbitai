import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://orbitai.sultanx.dev";

export default function robots(): MetadataRoute.Robots {
  const disallowed = [
    "/dashboard",
    "/dashboard/",
    "/api/",
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/demo", "/privacy", "/terms", "/llms.txt", "/llms-full.txt"],
        disallow: disallowed,
      },
      // Explicitly welcome AI search & answer-engine crawlers for GEO
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "anthropic-ai",
          "Google-Extended",
        ],
        allow: ["/", "/demo", "/privacy", "/terms", "/llms.txt", "/llms-full.txt"],
        disallow: disallowed,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
