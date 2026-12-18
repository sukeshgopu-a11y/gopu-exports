// Display order for product categories on buyer-facing lists (catalogue PDF, enquiry form).
export const PRODUCT_CATEGORY_ORDER = [
  "Spices",
  "Spice Powders & Blends",
  "Rice & Grains",
  "Millets",
  "Pulses",
  "Oil Seeds",
  "Processed Agricultural Products",
  "Fresh Fruits",
  "Fresh Vegetables",
];

export function categoryRank(category: string) {
  const index = PRODUCT_CATEGORY_ORDER.indexOf(category);
  return index === -1 ? PRODUCT_CATEGORY_ORDER.length : index;
}

export type ProductOptionGroup = { category: string; products: string[] };

export function groupProductTitles(products: Array<{ title: string; category: string }>): ProductOptionGroup[] {
  const groups = new Map<string, Set<string>>();
  for (const { title, category } of products) {
    const cleanTitle = title?.trim();
    if (!cleanTitle) continue;
    const key = category?.trim() || "Other products";
    if (!groups.has(key)) groups.set(key, new Set());
    groups.get(key)!.add(cleanTitle);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => categoryRank(a) - categoryRank(b) || a.localeCompare(b))
    .map(([category, titles]) => ({ category, products: [...titles].sort((a, b) => a.localeCompare(b)) }));
}
