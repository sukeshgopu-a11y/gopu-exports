import { NextRequest, NextResponse } from "next/server";
import { optedOut, setAnalyticsPreference } from "@/lib/crmAnalyticsPreference";

export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
};

export function GET(request: NextRequest) {
  const excluded = optedOut(request);
  const headline = excluded ? "This browser is excluded" : "Exclude this browser?";
  const detail = excluded
    ? "Visits from this browser are excluded from the website reports in Gopu CRM."
    : "Keep visits from this browser out of the website reports in Gopu CRM.";
  const action = excluded ? "include" : "exclude";
  const label = excluded ? "Remove exclusion" : "Exclude this browser";
  return new NextResponse(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Website analytics preference | Gopu Exports</title>
  <style>
    * {box-sizing:border-box}
    body {margin:0;background:#f8f9f6;color:#253933;font:1rem/1.55 system-ui,sans-serif}
    main {max-width:34rem;margin:clamp(2rem,12vh,8rem) auto;padding:1.5rem}
    header {color:#064e3b;letter-spacing:.14em;font-size:.85rem;font-weight:750;border-bottom:2px solid #d4a83f;padding-bottom:1rem}
    h1 {font-size:clamp(1.75rem,5vw,2.25rem);line-height:1.2;color:#064e3b;margin:2rem 0 1rem}
    p {margin:.75rem 0}
    button {border:1px solid #064e3b;border-radius:.5rem;background:#064e3b;color:white;padding:.8rem 1.25rem;font:inherit;font-weight:600;cursor:pointer}
    button:focus-visible {outline:3px solid #ad720b;outline-offset:3px}
    form {margin:1.5rem 0}
    small {display:block;font-size:.92rem;color:#465d55}
  </style>
</head>
<body><main>
  <header>GOPU EXPORTS</header>
  <h1>${headline}</h1>
  <p>${detail} Enquiries and quote requests still go through.</p>
  <form method="post" action="?preference=${action}"><button type="submit">${label}</button></form>
  <small>The exclusion lasts 180 days or until you clear cookies. Opening the CRM while signed in renews it. Set this preference separately in each browser.</small>
</main></body></html>`, { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}

export function POST(request: NextRequest) {
  if (request.headers.get("origin") !== "https://gopuexports.com" ||
      request.nextUrl.hostname !== "gopuexports.com") {
    return new NextResponse("Invalid origin", { status: 403, headers });
  }
  const preference = request.nextUrl.searchParams.get("preference");
  if (preference !== "exclude" && preference !== "include") {
    return new NextResponse("Invalid preference", { status: 400, headers });
  }
  const response = NextResponse.redirect("https://gopuexports.com/api/analytics/preferences", { status: 303, headers });
  setAnalyticsPreference(response, preference === "exclude");
  return response;
}
