const APP_VERSION = "0.1.0";

interface WorkerEnv {
  ASSETS?: Fetcher;
  GOOGLE_SITE_VERIFICATION?: string;
}

interface DemoProperty {
  id: string;
  title: string;
  city: string;
  area: string;
  propertyType: "apartment" | "house" | "plot" | "commercial";
  intent: "buy" | "rent";
  bhk: number;
  priceInr: number;
  priceDisplay: string;
  areaSqFt: number;
  readiness: "ready_to_move" | "under_construction";
  availabilityStatus: "available";
  lastVerifiedAt: string;
  source: string;
  synthetic: true;
}

const SYNTHETIC_PROPERTIES: readonly DemoProperty[] = [
  {
    id: "prop_ggn_001",
    title: "Emerald Enclave 3 BHK Apartment",
    city: "Gurgaon",
    area: "Sohna Road",
    propertyType: "apartment",
    intent: "buy",
    bhk: 3,
    priceInr: 11_500_000,
    priceDisplay: "INR 1.15 Cr",
    areaSqFt: 1680,
    readiness: "ready_to_move",
    availabilityStatus: "available",
    lastVerifiedAt: "2026-12-11T00:00:00Z",
    source: "synthetic_demo_catalog",
    synthetic: true
  },
  {
    id: "prop_ggn_002",
    title: "Aravalli Greens 3 BHK Residence",
    city: "Gurgaon",
    area: "Sohna Road",
    propertyType: "apartment",
    intent: "buy",
    bhk: 3,
    priceInr: 10_800_000,
    priceDisplay: "INR 1.08 Cr",
    areaSqFt: 1540,
    readiness: "ready_to_move",
    availabilityStatus: "available",
    lastVerifiedAt: "2026-12-11T00:00:00Z",
    source: "synthetic_demo_catalog",
    synthetic: true
  },
  {
    id: "prop_ggn_003",
    title: "Golf Course Extension 2 BHK Suite",
    city: "Gurgaon",
    area: "Golf Course Extension Road",
    propertyType: "apartment",
    intent: "buy",
    bhk: 2,
    priceInr: 9_200_000,
    priceDisplay: "INR 92 Lakh",
    areaSqFt: 1240,
    readiness: "ready_to_move",
    availabilityStatus: "available",
    lastVerifiedAt: "2026-12-11T00:00:00Z",
    source: "synthetic_demo_catalog",
    synthetic: true
  },
  {
    id: "prop_ggn_004",
    title: "Sector 56 Semi-Furnished 3 BHK",
    city: "Gurgaon",
    area: "Sector 56",
    propertyType: "apartment",
    intent: "rent",
    bhk: 3,
    priceInr: 52_000,
    priceDisplay: "INR 52,000 / month",
    areaSqFt: 1620,
    readiness: "ready_to_move",
    availabilityStatus: "available",
    lastVerifiedAt: "2026-12-11T00:00:00Z",
    source: "synthetic_demo_catalog",
    synthetic: true
  }
];

function securityHeaders(contentType?: string): Record<string, string> {
  const headers: Record<string, string> = {
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), geolocation=()",
    "Content-Security-Policy":
      "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; img-src 'self' data:; connect-src 'self' https://cloudflareinsights.com; frame-ancestors 'none'; base-uri 'self'"
  };
  if (contentType) {
    headers["Content-Type"] = contentType;
  }
  return headers;
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      ...securityHeaders("application/json; charset=utf-8"),
      "Cache-Control": "no-store"
    }
  });
}

function escapeHtmlAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function renderFallbackHtml(gscToken?: string): string {
  const verificationMeta = gscToken?.trim()
    ? `\n  <meta name="google-site-verification" content="${escapeHtmlAttr(gscToken.trim())}" />`
    : "";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AI Voice Agent for Real Estate in India | OrbitAI</title>
  <meta name="description" content="OrbitAI is an AI voice receptionist built for residential real estate teams in India." />
  <link rel="canonical" href="https://orbitai.sultanx.dev/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="AI Voice Agent for Real Estate in India | OrbitAI" />
  <meta property="og:description" content="A smarter first response to every property enquiry. AI voice receptionist for residential real estate teams in India." />
  <meta property="og:url" content="https://orbitai.sultanx.dev/" />
  <meta property="og:image" content="https://orbitai.sultanx.dev/meta/twitter-card.jpg" />
  <meta property="og:image:width" content="1024" />
  <meta property="og:image:height" content="536" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@sultanxdev" />
  <meta name="twitter:title" content="AI Voice Agent for Real Estate in India | OrbitAI" />
  <meta name="twitter:description" content="A smarter first response to every property enquiry. AI voice receptionist for residential real estate teams in India." />
  <meta name="twitter:image" content="https://orbitai.sultanx.dev/meta/twitter-card.jpg" />${verificationMeta}
</head>
<body>
  <div id="root">OrbitAI — AI Voice Agent for Real Estate in India</div>
</body>
</html>`;
}

export default {
  async fetch(request: Request, env?: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const { pathname, searchParams } = url;

    console.log(
      JSON.stringify({
        level: "info",
        event: "http_request",
        method: request.method,
        path: pathname,
        host: url.hostname
      })
    );

    if (pathname === "/health") {
      return jsonResponse({
        status: "ok",
        service: "orbitai-web",
        version: APP_VERSION,
        timestamp: new Date().toISOString()
      });
    }

    if (pathname === "/ready") {
      return jsonResponse({
        status: "ready",
        service: "orbitai-web",
        checks: { edge: "ok" }
      });
    }

    if (pathname === "/robots.txt") {
      return new Response(
        "User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://orbitai.sultanx.dev/sitemap.xml\n",
        { status: 200, headers: securityHeaders("text/plain; charset=utf-8") }
      );
    }

    if (pathname === "/sitemap.xml") {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>https://orbitai.sultanx.dev/</loc>
    <lastmod>2026-12-12</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>https://orbitai.sultanx.dev/meta/twitter-card.jpg</image:loc>
      <image:title>OrbitAI — AI Voice Agent for Real Estate in India</image:title>
    </image:image>
  </url>
</urlset>`;
      return new Response(xml, {
        status: 200,
        headers: securityHeaders("application/xml; charset=utf-8")
      });
    }

    const gscToken = env?.GOOGLE_SITE_VERIFICATION?.trim();
    if (gscToken && pathname === `/google${gscToken}.html`) {
      return new Response(`google-site-verification: google${gscToken}.html`, {
        status: 200,
        headers: securityHeaders("text/html; charset=utf-8")
      });
    }

    if (pathname === "/api/v1/demo/properties") {
      const intent = (searchParams.get("intent") ?? "").toLowerCase();
      const area = (searchParams.get("area") ?? "").toLowerCase();
      const bhkParam = searchParams.get("bhk");
      const maxPriceParam = searchParams.get("maxPriceInr");
      const bhk = bhkParam ? Number(bhkParam) : null;
      const maxPriceInr = maxPriceParam ? Number(maxPriceParam) : null;

      const filtered = SYNTHETIC_PROPERTIES.filter((item) => {
        if (intent && item.intent !== intent) return false;
        if (bhk && item.bhk !== bhk) return false;
        if (area && !item.area.toLowerCase().includes(area) && !item.city.toLowerCase().includes(area)) {
          return false;
        }
        if (maxPriceInr && item.priceInr > maxPriceInr) return false;
        return true;
      }).slice(0, 3);

      return jsonResponse({
        synthetic: true,
        totalReturned: filtered.length,
        items: filtered
      });
    }

    if (env?.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request);
      const mergedHeaders = new Headers(assetRes.headers);
      for (const [k, v] of Object.entries(securityHeaders())) {
        mergedHeaders.set(k, v);
      }

      const contentType = mergedHeaders.get("content-type") ?? "";
      if (contentType.includes("text/html")) {
        mergedHeaders.set("Cache-Control", "public, max-age=0, must-revalidate");
      } else if (pathname.startsWith("/assets/")) {
        mergedHeaders.set("Cache-Control", "public, max-age=31536000, immutable");
      } else if (pathname.startsWith("/meta/")) {
        mergedHeaders.set("Cache-Control", "public, max-age=86400");
      }

      if (
        gscToken &&
        contentType.includes("text/html") &&
        typeof HTMLRewriter !== "undefined"
      ) {
        const rewritten = new HTMLRewriter()
          .on("head", {
            element(el) {
              el.append(
                `<meta name="google-site-verification" content="${escapeHtmlAttr(gscToken)}" />`,
                { html: true }
              );
            }
          })
          .transform(
            new Response(assetRes.body, {
              status: assetRes.status,
              statusText: assetRes.statusText,
              headers: mergedHeaders
            })
          );
        return rewritten;
      }

      return new Response(assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers: mergedHeaders
      });
    }

    if (pathname === "/") {
      return new Response(renderFallbackHtml(gscToken), {
        status: 200,
        headers: {
          ...securityHeaders("text/html; charset=utf-8"),
          "Cache-Control": "public, max-age=300"
        }
      });
    }

    return jsonResponse({ error: "not_found", message: "Route not found" }, 404);
  }
} satisfies ExportedHandler<WorkerEnv>;
