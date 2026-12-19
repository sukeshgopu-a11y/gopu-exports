import type { MetadataRoute } from "next";
import { GUIDE_SLUGS, TRANSLATIONS, guidePath } from "@/lib/importGuides";
import { IMPORT_GUIDES } from "@/lib/buyerGuides";
import { catalogueImages } from "@/lib/catalogueImages";
import { getPublicProducts } from "@/lib/publicCatalogue";
import { getPublicGalleryImages } from "@/lib/publicGallery";

import { getPublicBlogPosts } from "@/lib/blogStore";
import { CATEGORY_LANDING_PAGES } from "@/lib/categoryLandingPages";
import { EXPORT_OPERATION_PAGES } from "@/lib/exportOperationPages";


const BASE_URL = "https://gopuexports.com";
// Date of this reviewed content revision; never generated from request time.
const CONTENT_REVISED = "2026-09-16";
// Product pages now link to buying guides and show related public products.
const PRODUCT_TEMPLATE_REVISED = "2026-12-19";
const IMPORT_GUIDES_REVISED = "2026-12-19";
const BUYER_INTENT_REVISED = "2026-12-03";
const PRIORITY_PRODUCT_SLUGS = new Set(["basmati-1121-rice", "basmati-rice", "non-basmati-rice", "sona-masoori-rice", "red-chilli", "red-chilli-powder", "turmeric-fingers", "turmeric-powder", "garam-masala"]);
const PRIORITY_CATEGORY_SLUGS = new Set(["rice-exporters-from-india", "spice-exporters-from-india", "agricultural-exporter-hyderabad-telangana", "indian-agricultural-products-exporters"]);
const CATEGORY_TEMPLATE_REVISED = "2026-11-22";
const COMPANY_VERIFICATION_REVISED = "2026-12-15";
const REGISTRATION_GUIDES = new Set(["apeda-products-exporters-india", "spice-board-products-exporters-india"]);
const STATIC_LAST_MODIFIED: Record<string, string> = {
  "": IMPORT_GUIDES_REVISED,
  "/resources": IMPORT_GUIDES_REVISED,
  "/gopu-exports-catalogue.pdf": IMPORT_GUIDES_REVISED,
  "/markets": IMPORT_GUIDES_REVISED,
  "/about": "2026-10-09",
  "/products": IMPORT_GUIDES_REVISED,
  "/blog": IMPORT_GUIDES_REVISED,
  "/company-verification": COMPANY_VERIFICATION_REVISED,
  "/certifications": COMPANY_VERIFICATION_REVISED,
  "/contact": IMPORT_GUIDES_REVISED,
  "/shipping-policy": BUYER_INTENT_REVISED,
};

function latestRevision(revision: string, updatedAt?: string) {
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
    "/gopu-exports-catalogue.pdf",
  ].map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: STATIC_LAST_MODIFIED[path],
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));

  const [products, galleryImages, posts] = await Promise.all([
    getPublicProducts(),
    getPublicGalleryImages().catch(() => []),
    getPublicBlogPosts().catch(() => []),
  ]);
  const galleryRoutes: MetadataRoute.Sitemap = galleryImages.length ? [{
    url: BASE_URL + "/gallery",
    changeFrequency: "monthly",
    priority: 0.6,
  }] : [];

  const resourceRoutes: MetadataRoute.Sitemap = EXPORT_OPERATION_PAGES.map((page) => ({
    url: `${BASE_URL}/resources/${page.slug}`,
    lastModified: ["packaging-standards", "buyer-faq", "global-supply-network"].includes(page.slug)
      ? IMPORT_GUIDES_REVISED
      : ["export-enquiry-support", "bulk-orders"].includes(page.slug) ? CONTENT_REVISED : undefined,

    changeFrequency: "monthly",
    priority: 0.65,
  }));

  const translatedRoutes: MetadataRoute.Sitemap = GUIDE_SLUGS.flatMap(slug =>
    TRANSLATIONS.map(lang => ({
      url: BASE_URL + guidePath(slug, lang),
      lastModified: IMPORT_GUIDES_REVISED,
    })),
  );

  const categoryRoutes: MetadataRoute.Sitemap = CATEGORY_LANDING_PAGES.map((page) => ({
    url: `${BASE_URL}/export/${page.slug}`,
    lastModified: REGISTRATION_GUIDES.has(page.slug)
      ? COMPANY_VERIFICATION_REVISED
      : PRIORITY_CATEGORY_SLUGS.has(page.slug)
      ? IMPORT_GUIDES_REVISED
      : page.productCategory
      ? CATEGORY_TEMPLATE_REVISED
      : ["spice-powder-exporter-india", "spice-exporters-from-india"].includes(page.slug)
          ? CONTENT_REVISED
          : undefined,

    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map(product => ({
    url: BASE_URL + "/products/" + product.slug,
    images: catalogueImages(product.image),
    lastModified: latestRevision(PRODUCT_TEMPLATE_REVISED, product.updatedAt),
    changeFrequency: "weekly",
    priority: PRIORITY_PRODUCT_SLUGS.has(product.slug) ? 0.9 : 0.7,
  }));

  const blogRoutes: MetadataRoute.Sitemap = posts
    .map((post) => ({
      url: `${BASE_URL}/blog/${post.slug}`,
      lastModified: Object.hasOwn(IMPORT_GUIDES, post.slug)
        ? latestRevision(IMPORT_GUIDES_REVISED, post.updatedAt || post.publishedAt || post.createdAt)
        : post.updatedAt || post.publishedAt || post.createdAt || undefined,
      changeFrequency: "monthly",
      priority: 0.6,
    }));

  return [...staticRoutes, ...galleryRoutes, ...categoryRoutes, ...translatedRoutes, ...resourceRoutes, ...productRoutes, ...blogRoutes];
}

