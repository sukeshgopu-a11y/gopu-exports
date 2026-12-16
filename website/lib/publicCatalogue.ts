import "server-only";
import { cache } from "react";
import { PRODUCTS, type Product } from "./products";
import { cleanPublicProduct } from "./publicProductCopy";
import { createPublicClient } from "@/src/lib/supabase/public";
import { productToApi, type ProductRow } from "@/src/lib/supabase/data";

export type PublicProduct = Pick<Product, "slug" | "title" | "category" | "image"> & Partial<Product> & { _id: string; updatedAt?: string; metaTitle?: string; metaDescription?: string; exportCountries?: string[]; exportPorts?: string[]; containerCapacity?: string; certifications?: string[] };
// The page shell streams immediately; preserve the live visibility check's 8s budget.
const CATALOGUE_TIMEOUT_MS = 8000;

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
  const { data, error } = await query.returns<ProductRow[]>();

  if (error) {
    throw new Error(`Public catalogue unavailable: ${error.message}`);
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
  if (!response.ok) throw new Error(`CRM catalogue visibility unavailable (${response.status})`);
  const rows: { slug: string }[] = await response.json();
  return new Set(rows.map(row => row.slug));
}

async function loadProducts(slugs?: string[]): Promise<PublicProduct[]> {
  // Always recheck both sources; a cache must not resurrect hidden products.
  const signal = AbortSignal.timeout(CATALOGUE_TIMEOUT_MS);
  const [products, visible] = await Promise.all([getCatalogueDetails(signal, slugs), getVisibleSlugs(signal, slugs)]);
  return visible ? products.filter(product => visible.has(product.slug)) : products;
}

export const getPublicProducts = cache(() => loadProducts());

export async function getPublicProductsBySlug(slugs: readonly string[]): Promise<PublicProduct[]> {
  const safeSlugs = [...new Set(slugs.filter(slug => /^[a-z0-9-]+$/.test(slug)))];
  return safeSlugs.length ? loadProducts(safeSlugs) : [];
}
