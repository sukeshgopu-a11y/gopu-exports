import { SITE_URL } from "./seo";

// Only stable public catalogue files. Exclude stock-photo links, private
// buckets and signed URLs. A missing image must never drop the product URL.
export function catalogueImages(image?: string): string[] | undefined {
  if (!image) return;
  try {
    const url = new URL(image, SITE_URL);
    const productFile =
      (url.origin === SITE_URL && url.pathname.startsWith("/products/")) ||
      (url.origin === "https://fqepkwnjdlmauskofafd.supabase.co" &&
        url.pathname.startsWith("/storage/v1/object/public/products/"));
    if (!productFile || url.username || url.password || url.search || url.hash) return;
    if (!/\.(?:jpe?g|webp|png|avif)$/i.test(url.pathname)) return;
    // Next 16.4 serializes the image location verbatim into XML.
    return [url.href.replaceAll("&", "&amp;")];
  } catch {
    return;
  }
}
