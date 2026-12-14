import "server-only";
import { cache } from "react";
import { PRODUCTS, type Product } from "./products";
import { cleanPublicProduct } from "./publicProductCopy";
import { createPublicClient } from "@/src/lib/supabase/public";
import { productToApi, type ProductRow } from "@/src/lib/supabase/data";

export type PublicProduct = Pick<Product, "slug" | "title" | "category" | "image"> & Partial<Product> & { _id: string; updatedAt?: string; metaTitle?: string; metaDescription?: string; exportCountries?: string[]; exportPorts?: string[]; containerCapacity?: string; certifications?: string[] };
async function getCatalogueDetails(): Promise<PublicProduct[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return PRODUCTS.map(product => cleanPublicProduct({ ...product, _id: product.slug }));
  }
  const { data, error } = await createPublicClient()
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .returns<ProductRow[]>();

  if (error) {
    throw new Error(`Public catalogue unavailable: ${error.message}`);
  }

  // A successful empty response is authoritative: never resurrect deactivated products.
  return (data ?? []).map(row => cleanPublicProduct(productToApi(row) as PublicProduct));
}

async function getVisibleSlugs(): Promise<Set<string> | null> {
  const origin = process.env.CRM_CATALOGUE_URL;
  const key = process.env.CRM_CATALOGUE_PUBLISHABLE_KEY;
  if (!origin && !key && !process.env.VERCEL) return null;
  if (!origin || !key) throw new Error("CRM catalogue visibility is not configured");

  const url = new URL("/rest/v1/web_products", origin);
  url.searchParams.set("select", "slug");
  url.searchParams.set("is_active", "eq.true");
  const response = await fetch(url, {
    headers: { apikey: key },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`CRM catalogue visibility unavailable (${response.status})`);
  const rows: { slug: string }[] = await response.json();
  return new Set(rows.map(row => row.slug));
}

export const getPublicProducts = cache(async (): Promise<PublicProduct[]> => {
  const [products, visible] = await Promise.all([getCatalogueDetails(), getVisibleSlugs()]);
  return visible ? products.filter(product => visible.has(product.slug)) : products;
});
