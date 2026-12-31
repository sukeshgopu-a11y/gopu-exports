import { hasCrmCookie, optedOut } from "@/lib/crmAnalyticsPreference";
import { requireAdminClient, unauthorized } from "@/lib/adminAuth";
import { createPublicClient } from "@/src/lib/supabase/public";
import { NextRequest, NextResponse } from "next/server";
import { getVercelOidcToken } from "@vercel/oidc";
import { randomUUID } from "node:crypto";

export const dynamic = "force-dynamic";

const ALLOWED_EVENTS = new Set([
  "page_view",
  "product_view",
  "cta_click",
  "whatsapp_click",
  "email_click",
  "phone_click",
  "inquiry_submit",
  "quote_submit",
  "scroll_depth",
  "session_duration",
]);

function cleanText(value: unknown, max = 240) {
  return String(value ?? "").trim().slice(0, max);
}

function cleanMetadata(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const entries = Object.entries(value as Record<string, unknown>).slice(0, 20);
  return Object.fromEntries(entries.map(([key, val]) => [key.slice(0, 60), cleanText(val, 300)]));
}


// CRM reads ex_web_events, not the website's visitor_events. Reuse the
// existing server-to-server enquiry destination; never forward preview traffic.
const CRM_EVENTS = new Set([
  "page_view", "product_view", "cta_click", "whatsapp_click", "email_click",
  "phone_click", "inquiry_submit", "quote_submit",
]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PUBLIC_ROUTE = /^\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]*$/i;
const CRM_WINDOW_MS = 60_000;
const CRM_MAX_PER_WINDOW = 90;
const CRM_MAX_BUCKETS = 2048;
const crmRateBuckets = new Map<string, { count: number; until: number }>();

function crmAllowsRequest(req: Request) {
  const origin = req.headers.get("origin");
  if (origin !== "https://gopuexports.com" && origin !== "https://www.gopuexports.com") return false;
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return false;
  const now = Date.now();
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim().slice(0, 80) || "unknown";
  let bucket = crmRateBuckets.get(ip);
  if (!bucket || bucket.until <= now) {
    if (crmRateBuckets.size >= CRM_MAX_BUCKETS) {
      for (const [key, entry] of crmRateBuckets) {
        if (entry.until <= now) crmRateBuckets.delete(key);
      }
      if (crmRateBuckets.size >= CRM_MAX_BUCKETS && !crmRateBuckets.has(ip)) return false;
    }
    bucket = { count: 0, until: now + CRM_WINDOW_MS };
    crmRateBuckets.set(ip, bucket);
  }
  bucket.count++;
  return bucket.count <= CRM_MAX_PER_WINDOW;
}

// A local development page can open the live site. In that case the
// request Origin is public but the referring document is local.
// null skips the event in CRM. An empty string still counts as direct traffic.
function crmReferrerOrigin(value: unknown): string | null {
  if (typeof value !== "string") return "";
  try {
    const ref = new URL(value);
    // URL normalizes host case, shorthand IPv4 and IPv6 before matching.
    const host = ref.hostname.replace(/\.$/, "");
    if (host === "localhost" || host.endsWith(".localhost") ||
        host === "0.0.0.0" || /^127(?:\.\d+){3}$/.test(host) ||
        host === "[::]" || host === "[::1]" || /^\[::ffff:7f[\da-f]{2}:[\da-f]{1,4}\]$/.test(host)) {
      return null;
    }
    return ["https:", "http:"].includes(ref.protocol) && !ref.username && !ref.password
      ? ref.origin.slice(0, 400)
      : "";
  } catch {
    return "";
  }
}

async function recordCrmAnalytics(req: NextRequest, body: Record<string, unknown>, country: string) {
  if (process.env.VERCEL_ENV !== "production" || optedOut(req) || hasCrmCookie(req)) return false;
  const eventType = String(body.event_type);
  const sessionId = typeof body.session_id === "string" ? body.session_id : "";
  const route = typeof body.path === "string" ? body.path : "";
  if (!CRM_EVENTS.has(eventType) || !UUID.test(sessionId) || route.length > 400 ||
      !PUBLIC_ROUTE.test(route) || /^\/(?:admin|dashboard|api)(?:\/|$)/i.test(route)) return false;
  const referrer = crmReferrerOrigin(body.referrer);
  if (referrer === null || !crmAllowsRequest(req)) return false;

  const configuredUrl = process.env.CRM_ENQUIRY_URL?.trim();
  const secret = (process.env.WEBSITE_ANALYTICS_SECRET ?? process.env.WEBSITE_ENQUIRY_SECRET)?.trim();
  if (!configuredUrl || !secret) return false;
  try {
    const endpoint = new URL(configuredUrl);
    if (endpoint.protocol !== "https:" || !endpoint.hostname.endsWith(".vercel.app") ||
        endpoint.username || endpoint.password || endpoint.port ||
        endpoint.pathname !== "/api/website/enquiry" || endpoint.search || endpoint.hash) {
      console.warn("CRM analytics destination invalid");
      return false;
    }
    endpoint.pathname = "/api/website/analytics";
    const token = await getVercelOidcToken();
    if (!token) return false;
    const properties: Record<string, string> = {};
    // The CRM needs only the brochure action, not arbitrary metadata, queries
    // or form fields that could contain buyer details.
    if (eventType === "cta_click" && body.metadata && typeof body.metadata === "object" &&
        "action" in body.metadata && body.metadata.action === "brochure_download") {
      properties.action = "brochure_download";
    }
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-website-analytics-secret": secret,
        "x-vercel-trusted-oidc-idp-token": token,
      },
      body: JSON.stringify({
        eventId: randomUUID(), sessionId, eventType, route,
        occurredAt: new Date().toISOString(),
        referrer,
        country: /^[A-Z]{2}$/i.test(country) ? country.toUpperCase() : "",
        device: ["mobile", "desktop", "tablet"].includes(String(body.device)) ? body.device : "",
        browser: ["Chrome", "Edge", "Safari", "Firefox", "Other"].includes(String(body.browser)) ? body.browser : "",
        properties,
      }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(2500),
    });
    const result = await response.json().catch(() => null);
    if (response.ok && result?.recorded === true) return true;
    console.warn("CRM analytics acknowledgement failed", response.status);
  } catch {
    console.warn("CRM analytics delivery failed");
  }
  return false;
}

export async function POST(req: NextRequest) {
  if (Number(req.headers.get("content-length") || 0) > 8192) {
    return NextResponse.json({ error: "Event too large" }, { status: 413 });
  }
  const raw = await req.text().catch(() => "");
  if (raw.length > 8192) return NextResponse.json({ error: "Event too large" }, { status: 413 });
  let body: Record<string, unknown> | null = null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) body = parsed as Record<string, unknown>;
  } catch { /* Invalid JSON */ }
  if (!body || !ALLOWED_EVENTS.has(String(body.event_type))) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }

  const event = body;
  const country = cleanText(req.headers.get("x-vercel-ip-country"), 4);
  const city = cleanText(req.headers.get("x-vercel-ip-city"), 120);
  const saveWebsite = async () => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return false;
    const supabase = createPublicClient();
    const { error } = await supabase.from("visitor_events").insert({
      event_type: cleanText(event.event_type, 40),
      session_id: cleanText(event.session_id, 80),
      path: cleanText(event.path, 400),
      referrer: cleanText(event.referrer, 400),
      country: country || null,
      city: city || null,
      device: cleanText(event.device, 40),
      browser: cleanText(event.browser, 80),
      metadata: cleanMetadata(event.metadata),
    });
    if (error) {
      console.error("Analytics event insert failed", error.message);
      return false;
    }
    return true;
  };
  const [local, crm] = await Promise.allSettled([saveWebsite(), recordCrmAnalytics(req, event, country)]);
  if (local.status === "rejected") console.warn("Website analytics delivery failed");
  const recorded = (local.status === "fulfilled" && local.value) || (crm.status === "fulfilled" && crm.value);
  return NextResponse.json({ success: recorded }, { status: recorded ? 201 : 202 });
}

export async function GET(req: NextRequest) {
  const supabase = await requireAdminClient();
  if (!supabase) return unauthorized();

  const { searchParams } = new URL(req.url);
  const limit = Math.min(Number(searchParams.get("limit") ?? 500), 1000);
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const { data, error } = await supabase
    .from("visitor_events")
    .select("id,event_type,session_id,path,referrer,country,city,device,browser,metadata,created_at")
    .gte("created_at", since.toISOString())
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Analytics summary failed", error.message);
    return NextResponse.json({ error: "Unable to load analytics." }, { status: 500 });
  }

  const events = data ?? [];
  const uniqueVisitors = new Set(events.map((event) => event.session_id).filter(Boolean)).size;
  const sessionDurations = events
    .filter((event) => event.event_type === "session_duration")
    .map((event) => Number((event.metadata as { seconds?: unknown } | null)?.seconds ?? 0))
    .filter((seconds) => Number.isFinite(seconds) && seconds > 0);
  const scrollDepths = events
    .filter((event) => event.event_type === "scroll_depth")
    .map((event) => Number((event.metadata as { depth?: unknown } | null)?.depth ?? 0))
    .filter((depth) => Number.isFinite(depth) && depth > 0);
  const countBy = (key: "path" | "country" | "device" | "browser" | "event_type") => {
    const counts = new Map<string, number>();
    for (const event of events) {
      const value = String(event[key] ?? "Unknown").trim() || "Unknown";
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  };

  return NextResponse.json({
    stats: {
      events: events.length,
      uniqueVisitors,
      pageViews: events.filter((event) => event.event_type === "page_view").length,
      leads: events.filter((event) => ["inquiry_submit", "quote_submit", "whatsapp_click", "email_click"].includes(event.event_type)).length,
      avgSessionSeconds: sessionDurations.length > 0 ? Math.round(sessionDurations.reduce((sum, value) => sum + value, 0) / sessionDurations.length) : 0,
      maxScrollDepth: scrollDepths.length > 0 ? Math.max(...scrollDepths) : 0,
    },
    topPages: countBy("path"),
    countries: countBy("country"),
    devices: countBy("device"),
    browsers: countBy("browser"),
    eventsByType: countBy("event_type"),
    recent: events.slice(0, 30),
  });
}
