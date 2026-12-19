type Guide = { href: string; label: string };

export const IMPORT_GUIDES: Record<string, Guide[]> = {
  "indian-millets-export-types-uses-global-demand": [
    { href: "/export/millet-suppliers-india", label: "Compare pearl, finger and foxtail millet for import" },
    { href: "/resources/bulk-orders", label: "Plan a bulk millet order" },
  ],
  "export-packaging-standards-spices-rice-fruits-vegetables": [
    { href: "/resources/packaging-standards", label: "Choose export packing and labels" },
    { href: "/resources/private-label-services", label: "Review private label options" },
  ],
  "documents-required-importing-food-products-from-india": [
    { href: "/resources/documentation-support", label: "Discuss the documents for your shipment" },
    { href: "/markets", label: "Find product options by destination" },
  ],
  "fresh-fruits-vegetables-export-india-quality-shipping": [
    { href: "/export/fresh-vegetables-exporters-india", label: "Compare fresh vegetables for export" },
    { href: "/resources/logistics-shipping", label: "Plan shipping for fresh produce" },
  ],
  "choose-reliable-agricultural-exporter-from-india": [
    { href: "/company-verification", label: "Check GOPU Exports company details" },
    { href: "/resources/quality-control", label: "Review quality checks before ordering" },
  ],
  "apeda-products-export-guide-international-buyers": [
    { href: "/export/apeda-products-exporters-india", label: "Review agricultural product categories" },
    { href: "/company-verification", label: "Check our APEDA registration" },
  ],
  "india-agri-export-outlook-2026-importers": [
    { href: "/markets", label: "Explore products by destination" },
    { href: "/export/indian-agricultural-products-exporters", label: "Compare Indian agricultural exports" },
  ],
};

export const PRODUCT_GUIDES: Record<string, Guide> = {
  "Rice & Grains": { href: "/export/rice-exporters-from-india", label: "Compare 1121 Basmati, IR64 and Sona Masoori rice" },
  Millets: { href: "/export/millet-suppliers-india", label: "Compare millet varieties and grain forms" },
  Spices: { href: "/export/spice-exporters-from-india", label: "Compare whole spices and quality requirements" },
  "Spice Powders & Blends": { href: "/export/spice-powder-exporter-india", label: "Review spice powder and blend specifications" },
  "Fresh Vegetables": { href: "/export/fresh-vegetables-exporters-india", label: "Compare fresh vegetables for export" },
  "Fresh Fruits": { href: "/blog/fresh-fruits-vegetables-export-india-quality-shipping", label: "Review fresh produce packing and shipping" },
};

// Only the public catalogue may supply suggestions. Explicit selections take precedence.
export function relatedProducts<T extends { slug: string; category: string }>(
  product: { slug: string; category: string; related?: string[] }, catalogue: T[],
): T[] {
  const selected = new Set(product.related);
  if (selected.size) return catalogue.filter(item => item.slug !== product.slug && selected.has(item.slug));
  const peers = catalogue.filter(item => item.category === product.category);
  const index = peers.findIndex(item => item.slug === product.slug);
  if (index < 0) return [];
  return [...peers.slice(index + 1), ...peers.slice(0, index)].slice(0, 3);
}
