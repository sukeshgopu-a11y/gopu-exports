import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { hasCrmCookie, setAnalyticsPreference } from "@/lib/crmAnalyticsPreference";
import { getVercelOidcToken } from "@vercel/oidc";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const crmOrigin = process.env.GOPU_CRM_ORIGIN;
  const crmRoute = /^\/(admin|api\/admin|auth\/admin|crm-static)(\/|$)/.test(pathname) || pathname === '/brand/gopu-exports-logo-2026.png' || pathname === '/brand/gopu-exports-crm-2026.png';
  if (crmOrigin && crmRoute) {
    const destination = new URL(crmOrigin);
    if (destination.protocol !== 'https:' || !destination.hostname.endsWith('.vercel.app') || destination.username || destination.password || destination.pathname !== '/' || destination.search || destination.hash) {
      return new NextResponse('CRM routing unavailable', { status: 503 });
    }
    const upstreamHeaders = new Headers(request.headers);
    upstreamHeaders.delete('x-vercel-trusted-oidc-idp-token');
    if (process.env.VERCEL_ENV === 'preview' || process.env.VERCEL_ENV === 'production') {
      const token = await getVercelOidcToken();
      if (!token) return new NextResponse('CRM routing unavailable', { status: 503 });
      upstreamHeaders.set('x-vercel-trusted-oidc-idp-token', token);
    }
    destination.pathname = pathname;
    destination.search = request.nextUrl.search;
    const response = NextResponse.rewrite(destination, { request: { headers: upstreamHeaders } });
    // Refresh the analytics opt-out on staff workspace visits, never on public
    // routes, static assets or unauthenticated visits to the login page.
    if (process.env.VERCEL_ENV === "production" && request.method === "GET" &&
        /^(?:www\.)?gopuexports\.com$/i.test(request.nextUrl.hostname) &&
        /^\/admin(?:\/|$)/.test(pathname) && hasCrmCookie(request)) {
      setAnalyticsPreference(response, true);
    }
    return response;
  }
  if (crmRoute && pathname !== '/admin/login') return NextResponse.next();
  let response = NextResponse.next({ request });

  if (pathname === "/dashboard/login") {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  if (pathname === "/admin/login") {
    return response;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: adminUser } = user
    ? await supabase
        .from("admin_users")
        .select("id")
        .eq("id", user.id)
        .eq("role", "admin")
        .maybeSingle()
    : { data: null };

  if (!user || !adminUser) {
    const url = new URL("/admin/login", request.url);
    url.searchParams.set("reason", user ? "admin" : "session");
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/api/admin/:path*", "/auth/admin/:path*", "/crm-static/:path*", "/brand/gopu-exports-logo-2026.png", "/brand/gopu-exports-crm-2026.png"],
};
