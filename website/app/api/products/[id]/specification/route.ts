import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { PAGE_SIZE, PAGE_WIDTH, PAGE_HEIGHT, MARGIN, TOP_Y, BOTTOM_Y, NAVY, TEAL, GOLD, SLATE, MUTED, LIGHT, BORDER, WHITE, cleanText, asList, drawTextBlock, embedProductImage, drawSectionTitle, drawKeyValue, drawImageBox, drawBullets } from "@/lib/pdfShared";
import { COMPANY } from "@/lib/company";
import { formatCommercialMoq } from "@/lib/moq";
import { getPublicProductsBySlug } from "@/lib/publicCatalogue";
import { hsDisplayLabel } from "@/lib/publicSpecifications";



export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Spec = { label: string; value: string };
type Product = {
  _id?: string;
  slug: string;
  title: string;
  tagline?: string;
  category: string;
  image?: string;
  description?: string;
  origin?: string;
  moq?: string;
  packaging?: string;
  lead?: string;
  hs?: string;
  shelfLife?: string;
  applications?: string[];
  specs?: Spec[];
  benefits?: string[];
  related?: string[];
  exportCountries?: string[];
  exportPorts?: string[];
  containerCapacity?: string;
  certifications?: string[];
};

type RouteContext = { params: Promise<{ id: string }> };

function filenameFor(slug: string) {
  return `gopu-exports-${slug.replace(/[^a-z0-9-]/gi, "-").toLowerCase()}-specification.pdf`;
}

function defaultBuyerNotes(product: Product) {
  const category = cleanText(product.category).toLowerCase();
  const productName = cleanText(product.title, "this product");
  const notes = [
    `${productName} enquiries are reviewed with buyer quantity, destination, packing format, and documentation requirements before final quotation.`,
    "Food-grade export packing options, marking, palletization, and container planning can be discussed based on buyer requirements.",
    "Inspection, lab testing, and buyer document review can be coordinated where suitable for the product category and destination market.",
  ];

  if (category.includes("rice") || category.includes("grain") || category.includes("millet") || category.includes("pulse")) {
    notes.push("Bulk vessel, LCL, or FCL shipment assumptions should be confirmed against grade, bag size, and destination-port requirements.");
  } else if (category.includes("fruit") || category.includes("vegetable")) {
    notes.push("Fresh produce handling, cold-chain assumptions, carton size, and transit timing should be confirmed before shipment planning.");
  } else if (category.includes("spice")) {
    notes.push("Aroma, granulation, purity, moisture, and packaging expectations should be confirmed before commercial approval.");
  } else {
    notes.push("Product-specific packing, shelf-life, and handling requirements should be confirmed during export enquiry.");
  }

  return notes;
}

async function getProduct(slug: string): Promise<Product | null> {
  return (await getPublicProductsBySlug([slug])).find(product => product.slug === slug) ?? null;
}

function addHeader(page: PDFPage, bold: PDFFont, font: PDFFont) {
  page.drawRectangle({ x: 0, y: PAGE_HEIGHT - 92, width: PAGE_WIDTH, height: 92, color: NAVY });
  page.drawText("GOPU EXPORTS", { x: MARGIN, y: PAGE_HEIGHT - 43, size: 22, font: bold, color: WHITE });
  page.drawText("Indian Agricultural & Spice Exports", { x: MARGIN, y: PAGE_HEIGHT - 63, size: 9.5, font, color: rgb(0.78, 0.87, 0.92) });
  page.drawText(`${COMPANY.email} | ${COMPANY.phone} | gopuexports.com`, {
    x: MARGIN,
    y: PAGE_HEIGHT - 80,
    size: 8.5,
    font,
    color: rgb(0.78, 0.87, 0.92),
  });
  page.drawRectangle({ x: PAGE_WIDTH - 185, y: PAGE_HEIGHT - 56, width: 142, height: 2, color: GOLD });
  page.drawText("PRODUCT SPECIFICATION", { x: PAGE_WIDTH - 185, y: PAGE_HEIGHT - 45, size: 8.5, font: bold, color: WHITE });
}

function addFooter(page: PDFPage, font: PDFFont, bold: PDFFont, pageNumber: number, pageCount: number) {
  page.drawLine({ start: { x: MARGIN, y: 44 }, end: { x: PAGE_WIDTH - MARGIN, y: 44 }, thickness: 0.5, color: BORDER });
  page.drawText("GOPU Exports - Buyer review document", { x: MARGIN, y: 28, size: 8, font: bold, color: TEAL });
  page.drawText(`Page ${pageNumber} of ${pageCount}`, { x: PAGE_WIDTH - MARGIN - 58, y: 28, size: 8, font, color: MUTED });
}

export async function GET(req: NextRequest, { params }: RouteContext) {
  const { id: slug } = await params;
  let product: Product | null;
  try {
    product = await getProduct(slug);
  } catch (error) {
    console.error("Specification catalogue temporarily unavailable", error);
    return NextResponse.json({ error: "Specification temporarily unavailable. Please retry shortly." }, {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "30" },
    });
  }

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const image = await embedProductImage(pdf, product.image, req.nextUrl.origin);
  const commercialMoq = formatCommercialMoq(product);
  const productUrl = `${req.nextUrl.origin}/products/${product.slug}`;
  const inquiryUrl = `${req.nextUrl.origin}/contact?product=${encodeURIComponent(product.title)}`;
  const specs = (product.specs ?? []).filter((spec) => cleanText(spec.label) && cleanText(spec.value));

  let page = pdf.addPage(PAGE_SIZE);
  addHeader(page, bold, font);
  let y = TOP_Y;

  const newPage = () => {
    page = pdf.addPage(PAGE_SIZE);
    addHeader(page, bold, font);
    y = TOP_Y;
  };

  const ensureSpace = (height: number) => {
    if (y - height < BOTTOM_Y) newPage();
  };

  page.drawText(`${cleanText(product.title).toUpperCase()} SPECIFICATION`, {
    x: MARGIN,
    y,
    size: 19,
    font: bold,
    color: NAVY,
  });
  y -= 20;
  page.drawText(cleanText(product.category), { x: MARGIN, y, size: 9.5, font: bold, color: TEAL });
  if (product.tagline) {
    page.drawText(cleanText(product.tagline), { x: MARGIN + 112, y, size: 9.5, font, color: MUTED });
  }

  const imageTop = y - 18;
  drawImageBox(page, image, PAGE_WIDTH - MARGIN - 178, imageTop - 126, 178, 126, font, bold);
  y -= 26;
  y = drawTextBlock({
    page,
    text: product.description || `Export specification sheet for ${product.title}.`,
    x: MARGIN,
    y,
    maxWidth: PAGE_WIDTH - MARGIN * 2 - 198,
    font,
    size: 10,
    color: SLATE,
    lineHeight: 14,
  });
  y = Math.min(y, imageTop - 142);

  ensureSpace(255);
  y = drawSectionTitle(page, y, "Product & Commercial Details", bold);
  const detailRows: Array<[string, string | undefined]> = [
    ["Product Name", product.title],
    ["Category", product.category],
    [hsDisplayLabel(product.hs), product.hs || "Available on request / confirmed during quotation"],
    ["Origin", product.origin || "India"],
    ["MOQ", commercialMoq],
    ["Packaging", product.packaging || "Food-grade export packing options reviewed by product and destination"],
    ["Shelf Life", product.shelfLife || "Depends on product category and packing format"],
    ["Lead Time", product.lead || "Confirmed after product, quantity, packing, and destination review"],
    ["Container Loading", product.containerCapacity],
    ["Loading Ports", asList(product.exportPorts).join(", ") || "Confirmed based on route and availability"],
    ["Export Destinations", asList(product.exportCountries).join(", ") || "Reviewed against buyer destination and import requirements"],
  ];
  for (const [label, value] of detailRows) {
    ensureSpace(36);
    y = drawKeyValue(page, font, bold, y, label, value);
  }

  if (specs.length > 0) {
    ensureSpace(70);
    y -= 12;
    y = drawSectionTitle(page, y, "Quality / Product Specifications", bold);
    for (const spec of specs) {
      ensureSpace(40);
      y = drawKeyValue(page, font, bold, y, spec.label, spec.value);
    }
  }

  const applications = asList(product.applications);
  const benefits = asList(product.benefits);
  const buyerNotes = benefits.length ? benefits : defaultBuyerNotes(product);
  const certifications = asList(product.certifications);

  ensureSpace(100);
  y -= 6;
  y = drawBullets(page, y, applications, font, bold, "Applications / Use Cases");
  ensureSpace(100);
  y = drawBullets(page, y, buyerNotes, font, bold, "Buyer Notes / Advantages");

  ensureSpace(150);
  y = drawSectionTitle(page, y, "Documentation & Certification Notes", bold);
  const documentationNotes = [
    certifications.length ? `Referenced certifications / documents: ${certifications.join(", ")}.` : "Available certification references and document copies can be shared with verified buyers on request.",
    "Product specification, packing assumptions, inspection requirements, certificate needs, destination port, and shipment terms should be confirmed before final quote preparation.",
    "Testing and third-party inspection scope, provider availability and costs must be confirmed during quotation. No product certification is implied.",
  ];
  for (const note of documentationNotes) {
    ensureSpace(36);
    const nextY = drawTextBlock({ page, text: note, x: MARGIN, y, maxWidth: PAGE_WIDTH - MARGIN * 2, font, size: 9.5, color: SLATE, lineHeight: 13 });
    y = nextY - 6;
  }

  ensureSpace(154);
  y = drawSectionTitle(page, y, "Buyer Enquiry", bold);
  page.drawRectangle({ x: MARGIN, y: y - 62, width: PAGE_WIDTH - MARGIN * 2, height: 76, color: LIGHT, borderColor: BORDER, borderWidth: 0.75 });
  page.drawText("For buyer enquiries, quote discussions, or document requests:", { x: MARGIN + 14, y: y - 8, size: 9.5, font: bold, color: TEAL });
  drawTextBlock({
    page,
    text: `${inquiryUrl} | ${COMPANY.email} | ${COMPANY.phone}. Product page: ${productUrl}`,
    x: MARGIN + 14,
    y: y - 25,
    maxWidth: PAGE_WIDTH - MARGIN * 2 - 28,
    font,
    size: 8.8,
    color: SLATE,
    lineHeight: 12,
  });
  y -= 94;

  ensureSpace(138);
  y = drawSectionTitle(page, y, "Company Disclaimer", bold);
  const disclaimer =
    "This specification sheet is prepared for preliminary B2B buyer review only. Product availability, final grade, origin, packaging, MOQ, lead time, pricing, inspection scope, certificate acceptance, and shipment terms are subject to seasonal availability, buyer requirements, destination-country rules, and written quotation or proforma invoice confirmation. Product images are indicative and may vary by crop, lot, grade, packing, and season. GOPU Exports does not guarantee import approval, customs clearance, lab results, freight timelines, or destination certification acceptance unless expressly confirmed in writing by the relevant authority or issuing body.";
  y = drawTextBlock({
    page,
    text: disclaimer,
    x: MARGIN,
    y,
    maxWidth: PAGE_WIDTH - MARGIN * 2,
    font,
    size: 8.4,
    color: MUTED,
    lineHeight: 12,
  });

  const pages = pdf.getPages();
  pages.forEach((pdfPage, index) => addFooter(pdfPage, font, bold, index + 1, pages.length));

  const pdfBytes = await pdf.save();
  const pdfBody = pdfBytes.buffer.slice(pdfBytes.byteOffset, pdfBytes.byteOffset + pdfBytes.byteLength) as ArrayBuffer;

  return new NextResponse(pdfBody, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filenameFor(product.slug)}"`,
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
