const APP_VERSION = "0.1.0";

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

function securityHeaders(contentType: string): Record<string, string> {
  return {
    "Content-Type": contentType,
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), geolocation=()",
    "Content-Security-Policy":
      "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'"
  };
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

function renderLandingHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Real Estate Voice AI — Inbound AI Receptionist for Property Enquiries</title>
  <meta name="description" content="An AI receptionist that turns inbound property enquiries into verified property matches, qualified leads and confirmed site visits." />
  <link rel="canonical" href="https://realestate.sultanx.dev/" />
  <meta property="og:title" content="Real Estate Voice AI — Inbound AI Receptionist" />
  <meta property="og:description" content="India-first inbound real-estate voice receptionist built with TypeScript, LiveKit, Sarvam, PostgreSQL, and Redis." />
  <meta property="og:url" content="https://realestate.sultanx.dev/" />
  <meta property="og:type" content="website" />
  <style>
    :root { color-scheme: light dark; --bg: #0b0f17; --surface: #121826; --border: #253047; --text: #eef2f7; --muted: #9aa7bd; --accent: #38bdf8; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; }
    main { max-width: 960px; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
    header { border-bottom: 1px solid var(--border); padding-bottom: 1.5rem; margin-bottom: 2rem; }
    .badge { display: inline-block; font-size: 0.78rem; padding: 0.25rem 0.65rem; border-radius: 999px; border: 1px solid var(--border); color: var(--accent); margin-bottom: 0.75rem; }
    h1 { font-size: clamp(1.8rem, 3.6vw, 2.5rem); line-height: 1.2; margin: 0 0 0.75rem; }
    h2 { font-size: 1.25rem; margin: 2rem 0 0.75rem; }
    p { color: var(--muted); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin: 1.25rem 0; }
    .card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1rem 1.15rem; }
    .card h3 { margin: 0 0 0.4rem; font-size: 1rem; }
    .notice { background: rgba(251, 191, 36, 0.08); border: 1px solid rgba(251, 191, 36, 0.35); border-radius: 10px; padding: 0.9rem 1rem; color: var(--text); font-size: 0.92rem; }
    .controls { display: flex; flex-wrap: wrap; gap: 0.6rem; margin: 1rem 0; }
    select, input, button { background: var(--surface); color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 0.5rem 0.75rem; font-size: 0.92rem; }
    button { background: var(--accent); color: #06121e; font-weight: 600; cursor: pointer; border: none; }
    .prop { border-top: 1px solid var(--border); padding: 0.75rem 0; }
    .prop:first-child { border-top: none; }
    .meta { font-size: 0.85rem; color: var(--muted); }
    a { color: var(--accent); }
    code { background: rgba(148, 163, 184, 0.14); padding: 0.1rem 0.35rem; border-radius: 4px; font-size: 0.88em; }
    footer { margin-top: 3rem; border-top: 1px solid var(--border); padding-top: 1.25rem; font-size: 0.88rem; color: var(--muted); }
  </style>
</head>
<body>
  <main>
    <header>
      <span class="badge">Phase 0 Prototype · v${APP_VERSION} · Synthetic Demo Data</span>
      <h1>Real Estate Voice AI</h1>
      <p>An AI receptionist that turns inbound property enquiries into verified property matches, qualified leads and confirmed site visits.</p>
      <p><a href="https://github.com/sultanxdev/real-estate-voice-ai">GitHub Repository</a> · <a href="https://sultanx.dev/projects/real-estate-voice-ai">Engineering Case Study</a> · <a href="/health">Health Check</a></p>
    </header>
    <section class="notice" aria-label="Demo status and limitations">
      <strong>Status &amp; Limitations:</strong> This public endpoint hosts the Phase 0 architecture overview and synthetic property-lookup sandbox. Properties, prices and verification timestamps shown here are <strong>synthetic demo records</strong>. Live PSTN/SIP telephony, Sarvam speech runtime, and multi-tenant production pilot deployment live in the repository packages and require configured provider credentials.
    </section>
    <section>
      <h2>Inbound Call Workflow</h2>
      <div class="grid">
        <article class="card"><h3>1. Inbound DID &amp; Disclosure</h3><p>Resolves the called Indian business number to one tenant deployment, then delivers the approved greeting and AI/recording disclosure.</p></article>
        <article class="card"><h3>2. Grounded Property Search</h3><p>Queries structured PostgreSQL inventory by city, area, BHK, budget and readiness. Never invents prices or availability.</p></article>
        <article class="card"><h3>3. Idempotent Booking &amp; Lead</h3><p>Reads back sensitive values, captures qualified lead details, and prevents concurrent double-booking with idempotency keys.</p></article>
        <article class="card"><h3>4. Safe Human Handoff</h3><p>Transfers to a sales agent when requested or uncertain, and creates a durable callback task if the transfer fails.</p></article>
      </div>
    </section>
    <section>
      <h2>Synthetic Inventory Lookup Sandbox</h2>
      <p>Test the grounded property-search filter contract (<code>GET /api/v1/demo/properties</code>) against synthetic Gurgaon residential listings.</p>
      <div class="controls">
        <select id="intent" aria-label="Intent"><option value="buy">Buy</option><option value="rent">Rent</option></select>
        <select id="bhk" aria-label="Bedrooms"><option value="">Any BHK</option><option value="2">2 BHK</option><option value="3" selected>3 BHK</option></select>
        <input id="area" type="text" placeholder="Area (e.g. Sohna Road)" value="Sohna Road" aria-label="Area" />
        <button id="searchBtn" type="button">Search Synthetic Inventory</button>
      </div>
      <div id="results" class="card" aria-live="polite">Loading synthetic listings...</div>
    </section>
    <section>
      <h2>Implemented vs Planned Scope</h2>
      <div class="grid">
        <article class="card"><h3>Implemented in Workspace</h3><p>Monorepo architecture, Zod contracts, Drizzle PostgreSQL schema, structured property filter, idempotent booking guard, bounded workflow validator, and edge landing page.</p></article>
        <article class="card"><h3>Requires Provider Credentials</h3><p>LiveKit Cloud / self-hosted SIP trunking, Sarvam Saaras STT / Bulbul TTS live audio tests, PostgreSQL + Redis runtime, and Cashfree billing webhooks.</p></article>
      </div>
    </section>
    <footer><p>Built by Sultan Alam (<code>sultanxdev</code>). Canonical host: <code>https://realestate.sultanx.dev</code>.</p></footer>
  </main>
  <script>
    async function runSearch() {
      var intent = document.getElementById("intent").value;
      var bhk = document.getElementById("bhk").value;
      var area = document.getElementById("area").value.trim();
      var params = new URLSearchParams();
      if (intent) params.set("intent", intent);
      if (bhk) params.set("bhk", bhk);
      if (area) params.set("area", area);
      var box = document.getElementById("results");
      box.textContent = "Querying synthetic inventory...";
      try {
        var res = await fetch("/api/v1/demo/properties?" + params.toString());
        var data = await res.json();
        if (!data.items || data.items.length === 0) {
          box.innerHTML = "<p>No exact synthetic matches found. Try broadening area, BHK, or intent.</p>";
          return;
        }
        box.innerHTML = data.items.map(function (p) {
          return '<div class="prop"><strong>' + p.title + '</strong> — ' + p.priceDisplay + '<br /><span class="meta">' + p.area + ', ' + p.city + ' · ' + p.bhk + ' BHK · ' + p.areaSqFt + ' sq ft · ' + p.availabilityStatus + ' · verified ' + p.lastVerifiedAt + ' (synthetic)</span></div>';
        }).join("");
      } catch (err) {
        box.textContent = "Failed to query synthetic inventory.";
      }
    }
    document.getElementById("searchBtn").addEventListener("click", runSearch);
    runSearch();
  </script>
</body>
</html>`;
}

export default {
  async fetch(request: Request): Promise<Response> {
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
        service: "realestate-voice-ai-web",
        version: APP_VERSION,
        timestamp: new Date().toISOString()
      });
    }

    if (pathname === "/ready") {
      return jsonResponse({
        status: "ready",
        service: "realestate-voice-ai-web",
        checks: { edge: "ok" }
      });
    }

    if (pathname === "/robots.txt") {
      return new Response(
        "User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://realestate.sultanx.dev/sitemap.xml\n",
        { status: 200, headers: securityHeaders("text/plain; charset=utf-8") }
      );
    }

    if (pathname === "/sitemap.xml") {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://realestate.sultanx.dev/</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>`;
      return new Response(xml, {
        status: 200,
        headers: securityHeaders("application/xml; charset=utf-8")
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

    if (pathname === "/") {
      return new Response(renderLandingHtml(), {
        status: 200,
        headers: {
          ...securityHeaders("text/html; charset=utf-8"),
          "Cache-Control": "public, max-age=300"
        }
      });
    }

    return jsonResponse({ error: "not_found", message: "Route not found" }, 404);
  }
} satisfies ExportedHandler;
