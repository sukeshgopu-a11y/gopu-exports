import "server-only";
import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { PRODUCTS, type Product } from "./products";
import { cleanPublicProduct } from "./publicProductCopy";
import { createPublicClient } from "@/src/lib/supabase/public";
import { productToApi, type ProductRow } from "@/src/lib/supabase/data";

export type PublicProduct = Pick<Product, "slug" | "title" | "category" | "image"> & Partial<Product> & { _id: string; updatedAt?: string; metaTitle?: string; metaDescription?: string; exportCountries?: string[]; exportPorts?: string[]; containerCapacity?: string; certifications?: string[] };
// Both live sources must succeed. Retry only the failed read, once, to avoid
// multiplying traffic or returning products with unconfirmed visibility.
const CATALOGUE_ATTEMPT_TIMEOUTS = [8000, 5000] as const;

class CatalogueHttpError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`);
  }
}

async function readCatalogueSource<T>(
  source: "website details" | "CRM visibility",
  read: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  for (const [attempt, timeout] of CATALOGUE_ATTEMPT_TIMEOUTS.entries()) {
    const signal = AbortSignal.timeout(timeout);
    try {
      return await read(signal);
    } catch (error) {
      // A no-store read during prerendering can signal a framework-controlled
      // dynamic-render bailout. Never rewrite it as an upstream failure.
      unstable_rethrow(error);
      const status = error instanceof CatalogueHttpError ? error.status : undefined;
      const timedOut = signal.aborted || (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError"));
      const networkError = error instanceof TypeError || status === 0;
      const transient = timedOut || networkError || status === 408 || (status !== undefined && status >= 500 && status <= 599);
      // Do not include URLs/keys or raw upstream bodies in application logs.
      const reason = timedOut ? "timeout" : networkError ? "network error" : status !== undefined ? `HTTP ${status}` : "unexpected error";
      if (transient && attempt === 0) {
        console.warn(`Catalogue ${source}: ${reason}; retrying once`);
        continue;
      }
      throw new Error(`Catalogue ${source}: ${reason} (attempt ${attempt + 1})`);
    }
  }
  throw new Error(`Catalogue ${source}: retry limit reached`);
}

async function getCatalogueDetails(signal: AbortSignal, slugs?: string[]): Promise<PublicProduct[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return PRODUCTS.filter(product => !slugs || slugs.includes(product.slug))
      .map(product => cleanPublicProduct({ ...product, _id: product.slug }));
  }
  const query = createPublicClient()
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .abortSignal(signal);
  if (slugs) query.in("slug", slugs);
  const { data, error, status } = await query.returns<ProductRow[]>();

  if (error) {
    throw new CatalogueHttpError(status);
  }

  // A successful empty response is authoritative: never resurrect deactivated products.
  return (data ?? []).map(row => cleanPublicProduct(productToApi(row) as PublicProduct));
}

async function getVisibleSlugs(signal: AbortSignal, slugs?: string[]): Promise<Set<string> | null> {
  const origin = process.env.CRM_CATALOGUE_URL;
  const key = process.env.CRM_CATALOGUE_PUBLISHABLE_KEY;
  if (!origin && !key && !process.env.VERCEL) return null;
  if (!origin || !key) throw new Error("CRM catalogue visibility is not configured");

  const url = new URL("/rest/v1/web_products", origin);
  url.searchParams.set("select", "slug");
  url.searchParams.set("is_active", "eq.true");
  if (slugs) url.searchParams.set("slug", "in.(" + slugs.join(",") + ")");
  const response = await fetch(url, {
    headers: { apikey: key },
    cache: "no-store",
    signal,
  });
  if (!response.ok) throw new CatalogueHttpError(response.status);
  const rows: { slug: string }[] = await response.json();
  return new Set(rows.map(row => row.slug));
}

// Public scope only. Retain the underlying records and any historical enquiries.
export function isRetiredProduct(value: string) {
  return /\b(?:millets?|bajra|ragi|foxtail)\b/i.test(value.replace(/_/g, " "));
}

export function inPublicRange(product: { slug: string; title: string; category: string }) {
  return !isRetiredProduct([product.slug, product.title, product.category].join(" "));
}

async function loadProducts(slugs?: string[]): Promise<PublicProduct[]> {
  // Always recheck both sources; a cache must not resurrect hidden products.
  const [products, visible] = await Promise.all([
    readCatalogueSource("website details", signal => getCatalogueDetails(signal, slugs)),
    readCatalogueSource("CRM visibility", signal => getVisibleSlugs(signal, slugs)),
  ]);
  return products.filter(product => inPublicRange(product) && (!visible || visible.has(product.slug)));
}

export const getPublicProducts = cache(() => loadProducts());

export async function getPublicProductsBySlug(slugs: readonly string[]): Promise<PublicProduct[]> {
  const safeSlugs = [...new Set(slugs.filter(slug => /^[a-z0-9-]+$/.test(slug)))];
  return safeSlugs.length ? loadProducts(safeSlugs) : [];
}
