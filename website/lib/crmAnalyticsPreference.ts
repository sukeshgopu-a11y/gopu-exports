import type { NextRequest, NextResponse } from "next/server";

// Reporting preference only. This must never grant access or identify a person.
const OPT_OUT = "__Secure-gopu-crm-analytics-off";
const SIX_MONTHS = 180 * 24 * 60 * 60;

export function hasCrmCookie(request: NextRequest) {
  // The staff session may span numbered chunks. Ignore customer sessions,
  // recovery and verifier cookies. Never copy the session onto the apex.
  return request.cookies.getAll().some(({ name, value }) =>
    /^gopu-crm-auth(?:\.\d+)?$/.test(name) && value.length > 0
  );
}

export function optedOut(request: NextRequest) {
  return request.cookies.get(OPT_OUT)?.value === "1";
}

export function setAnalyticsPreference(response: NextResponse, exclude: boolean) {
  // Public pages use the apex while the staff workspace uses www.
  response.cookies.set(OPT_OUT, exclude ? "1" : "", {
    domain: "gopuexports.com",
    path: "/api/analytics",
    maxAge: exclude ? SIX_MONTHS : 0,
    httpOnly: true,
    secure: true,
    sameSite: "lax",
  });
}
