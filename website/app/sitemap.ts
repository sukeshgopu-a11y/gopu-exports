import type { MetadataRoute } from "next";
import { getPublicProducts } from "@/lib/publicCatalogue";
import { getPublicGalleryImages } from "@/lib/publicGallery";

import { getPublicBlogPosts } from "@/lib/blogStore";
import { CATEGORY_LANDING_PAGES } from "@/lib/categoryLandingPages";
import { EXPORT_OPERATION_PAGES } from "@/lib/exportOperationPages";


const BASE_URL = "https://gopuexports.com";
// Date of this reviewed content revision; never generated from request time.
const CONTENT_REVISED = "2026-09-16";
// Product pages and specification PDFs were revised for MOQ and HS-heading clarity on 22 Nov 2026.
const PRODUCT_TEMPLATE_REVISED = "2026-11-22";
const BUYER_INTENT_REVISED = "2026-12-03";
const SEO_AUDIT_REVISED = "2026-12-09";
const SEO_AUDIT_CATEGORY_SLUGS = new Set(["millet-suppliers-india", "fresh-vegetables-exporters-india"]);
const PRIORITY_PRODUCT_SLUGS = new Set(["basmati-1121-rice", "basmati-rice", "non-basmati-rice", "sona-masoori-rice", "red-chilli", "red-chilli-powder", "turmeric-fingers", "turmeric-powder", "garam-masala"]);
const PRIORITY_CATEGORY_SLUGS = new Set(["rice-exporters-from-india", "spice-exporters-from-india"]);
const CATEGORY_TEMPLATE_REVISED = "2026-11-22";
const COMPANY_VERIFICATION_REVISED = "2026-10-04";
const STATIC_LAST_MODIFIED: Record<string, string> = {
  "": SEO_AUDIT_REVISED,
  "/about": SEO_AUDIT_REVISED,
  "/certifications": SEO_AUDIT_REVISED,
  "/products": "2026-11-22",
  "/blog": "2026-10-09",
  "/company-verification": COMPANY_VERIFICATION_REVISED,
  "/contact": BUYER_INTENT_REVISED,
  "/shipping-policy": BUYER_INTENT_REVISED,
};

function productLastModified(slug: string, updatedAt?: string) {
  const revision = PRIORITY_PRODUCT_SLUGS.has(slug) ? BUYER_INTENT_REVISED : PRODUCT_TEMPLATE_REVISED;
  return updatedAt && Date.parse(updatedAt) > Date.parse(revision) ? updatedAt : revision;
}

export const revalidate = 30;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/about",
    "/products",
    "/markets",
    "/certifications",
    "/company-verification",
    "/resources",
    "/blog",
    "/contact",
    "/privacy-policy",
    "/terms-and-conditions",
    "/cookie-policy",
    "/shipping-policy",
  ].map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: STATIC_LAST_MODIFIED[path],
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));

  let galleryRoutes: MetadataRoute.Sitemap = [];
  try {
    const galleryImages = await getPublicGalleryImages();
    if (galleryImages.length > 0) {
      galleryRoutes = [{
        url: `${BASE_URL}/gallery`,
        changeFrequency: "monthly",
        priority: 0.6,
      }];
    }
  } catch {
    galleryRoutes = [];
  }

  const resourceRoutes: MetadataRoute.Sitemap = EXPORT_OPERATION_PAGES.map((page) => ({
    url: `${BASE_URL}/resources/${page.slug}`,
    lastModified: ["export-enquiry-support", "bulk-orders", "global-supply-network"].includes(page.slug) ? CONTENT_REVISED : undefined,

    changeFrequency: "monthly",
    priority: 0.65,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = CATEGORY_LANDING_PAGES.map((page) => ({
    url: `${BASE_URL}/export/${page.slug}`,
    lastModified: SEO_AUDIT_CATEGORY_SLUGS.has(page.slug)
      ? SEO_AUDIT_REVISED
      : PRIORITY_CATEGORY_SLUGS.has(page.slug)
      ? BUYER_INTENT_REVISED
      : page.productCategory
      ? CATEGORY_TEMPLATE_REVISED
      : page.slug === "agricultural-exporter-hyderabad-telangana"
        ? "2026-10-07"
        : ["spice-powder-exporter-india", "spice-exporters-from-india", "apeda-products-exporters-india", "spice-board-products-exporters-india"].includes(page.slug)
          ? CONTENT_REVISED
          : undefined,

    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const productRoutes: MetadataRoute.Sitemap = (await getPublicProducts()).map(product => ({
    url: BASE_URL + "/products/" + product.slug,
    lastModified: productLastModified(product.slug, product.updatedAt),
    changeFrequency: "weekly",
    priority: ["red-chilli", "turmeric-powder", "red-chilli-powder"].includes(product.slug) ? 0.9 : 0.7,
  }));

  let posts: Awaited<ReturnType<typeof getPublicBlogPosts>> = [];
  try {
    posts = await getPublicBlogPosts();
  } catch {
    posts = [];
  }
  const blogRoutes: MetadataRoute.Sitemap = posts
    .map((post) => ({
      url: `${BASE_URL}/blog/${post.slug}`,
      lastModified: post.updatedAt || post.publishedAt || post.createdAt || undefined,
      changeFrequency: "monthly",
      priority: 0.6,
    }));

  return [...staticRoutes, ...galleryRoutes, ...categoryRoutes, ...resourceRoutes, ...productRoutes, ...blogRoutes];
}

