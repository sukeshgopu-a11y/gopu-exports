import { publicMetadata } from "@/lib/seo";
import { getPublicProducts, inPublicRange, isRetiredProduct } from "@/lib/publicCatalogue";
import { PRODUCTS } from "@/lib/products";
import { groupProductTitles } from "@/lib/productCategoryOrder";
import ContactPageClient from "./ContactPageClient";

export const metadata = publicMetadata(
  "Request an Export Quote from India",
  "International importers and distributors: request a quote for Indian spices, rice and agricultural products. Share your quantity, packing and destination.",
  "/contact",
);

async function getProductOptions() {
  try {
    const products = await getPublicProducts();
    if (products.length) return groupProductTitles(products);
  } catch (error) {
    console.error("Enquiry form: live catalogue unavailable, using reviewed product list", error);
  }
  return groupProductTitles(PRODUCTS.filter(inPublicRange));
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ product?: string; catalogue?: string }> }) {
  const [params, productGroups] = await Promise.all([searchParams, getProductOptions()]);
  return (
    <ContactPageClient
      initialProduct={typeof params.product === "string" && !isRetiredProduct(params.product) ? params.product.slice(0, 200) : ""}
      catalogue={Boolean(params.catalogue)}
      productGroups={productGroups}
    />
  );
}
