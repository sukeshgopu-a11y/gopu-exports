import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import { COMPANY } from "@/lib/company";
import { formatCommercialMoq } from "@/lib/moq";
import { getPublicProducts, type PublicProduct } from "@/lib/publicCatalogue";
import { hsDisplayLabel } from "@/lib/publicSpecifications";
import {
  PAGE_SIZE,
  PAGE_WIDTH,
  PAGE_HEIGHT,
  MARGIN,
  NAVY,
  TEAL,
  GOLD,
  SLATE,
  MUTED,
  LIGHT,
  BORDER,
  WHITE,
  cleanText,
  wrapText,
  drawTextBlock,
  embedProductImage,
  drawImageBox,
} from "@/lib/pdfShared";

// Full export catalogue: cover, category index and one product card per product,
// generated from the live public catalogue so it stays in step with the website.
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

const SITE = "gopuexports.com";
const CATEGORY_ORDER = ["Spices", "Spice Powders & Blends", "Rice & Grains", "Millets", "Pulses", "Oil Seeds", "Processed Agricultural Products", "Fresh Fruits", "Fresh Vegetables"];
const CARDS_PER_PAGE = 2;
const CARD_HEIGHT = 330;
const CONTENT_TOP = PAGE_HEIGHT - 80;

function categoryRank(category: string) {
  const index = CATEGORY_ORDER.indexOf(category);
  return index === -1 ? CATEGORY_ORDER.length : index;
}

function sortProducts(products: PublicProduct[]) {
  return [...products].sort((a, b) => categoryRank(a.category) - categoryRank(b.category) || a.category.localeCompare(b.category) || a.title.localeCompare(b.title));
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>) {
  const results: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const index = next++;
        results[index] = await fn(items[index]);
      }
    }),
  );
  return results;
}

function drawPageHeader(page: PDFPage, bold: PDFFont, font: PDFFont, label: string) {
  page.drawRectangle({ x: 0, y: PAGE_HEIGHT - 52, width: PAGE_WIDTH, height: 52, color: NAVY });
  page.drawText("GOPU EXPORTS", { x: MARGIN, y: PAGE_HEIGHT - 32, size: 14, font: bold, color: WHITE });
  page.drawText("Export Product Catalogue", { x: MARGIN + 118, y: PAGE_HEIGHT - 31, size: 9, font, color: rgb(0.78, 0.87, 0.92) });
  const width = bold.widthOfTextAtSize(label, 8.5);
  page.drawText(label, { x: PAGE_WIDTH - MARGIN - width, y: PAGE_HEIGHT - 31, size: 8.5, font: bold, color: GOLD });
}

function drawPageFooter(page: PDFPage, font: PDFFont, bold: PDFFont, pageNumber: number, pageCount: number) {
  page.drawLine({ start: { x: MARGIN, y: 40 }, end: { x: PAGE_WIDTH - MARGIN, y: 40 }, thickness: 0.5, color: BORDER });
  page.drawText(`${COMPANY.email}  |  ${COMPANY.phone} (WhatsApp)  |  ${SITE}`, { x: MARGIN, y: 25, size: 8, font: bold, color: TEAL });
  const label = `Page ${pageNumber} of ${pageCount}`;
  page.drawText(label, { x: PAGE_WIDTH - MARGIN - font.widthOfTextAtSize(label, 8), y: 25, size: 8, font, color: MUTED });
}

function drawCover(pdf: PDFDocument, font: PDFFont, bold: PDFFont, productCount: number, categoryCount: number) {
  const page = pdf.addPage(PAGE_SIZE);
  page.drawRectangle({ x: 0, y: PAGE_HEIGHT - 360, width: PAGE_WIDTH, height: 360, color: NAVY });
  page.drawRectangle({ x: MARGIN, y: PAGE_HEIGHT - 120, width: 70, height: 3, color: GOLD });
  page.drawText("GOPU EXPORTS", { x: MARGIN, y: PAGE_HEIGHT - 160, size: 34, font: bold, color: WHITE });
  page.drawText("Export Product Catalogue", { x: MARGIN, y: PAGE_HEIGHT - 195, size: 20, font, color: WHITE });
  page.drawText("INDIA, DELIVERED GLOBALLY.", { x: MARGIN, y: PAGE_HEIGHT - 222, size: 11, font: bold, color: GOLD });
  drawTextBlock({
    page,
    text: `Indian spices, rice, millets, pulses and agricultural products for importers, distributors, wholesalers and food businesses. ${productCount} products across ${categoryCount} categories, with specifications, packing and export terms confirmed per enquiry.`,
    x: MARGIN,
    y: PAGE_HEIGHT - 258,
    maxWidth: PAGE_WIDTH - MARGIN * 2 - 40,
    font,
    size: 10.5,
    color: rgb(0.82, 0.89, 0.93),
    lineHeight: 15,
  });

  let y = PAGE_HEIGHT - 400;
  page.drawText("Company registrations", { x: MARGIN, y, size: 13, font: bold, color: TEAL });
  page.drawRectangle({ x: MARGIN, y: y - 8, width: 52, height: 2, color: GOLD });
  y -= 26;
  const ids: Array<[string, string]> = [
    ["Legal name", COMPANY.legalName],
    ["IEC", COMPANY.iec],
    ["CIN", COMPANY.cin],
    ["GST", COMPANY.gst],
    ["APEDA RCMC", COMPANY.apedaRcmc],
    ["FSSAI Central", COMPANY.fssaiCentral],
    ["Spices Board (CRES)", COMPANY.spicesBoardCres],
  ];
  const colWidth = (PAGE_WIDTH - MARGIN * 2 - 12) / 2;
  ids.forEach(([label, value], index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = MARGIN + col * (colWidth + 12);
    const boxY = y - row * 38;
    page.drawRectangle({ x, y: boxY - 24, width: colWidth, height: 32, color: LIGHT, borderColor: BORDER, borderWidth: 0.5 });
    page.drawText(label, { x: x + 9, y: boxY - 3, size: 7.5, font: bold, color: TEAL });
    page.drawText(cleanText(value), { x: x + 9, y: boxY - 16, size: 9, font, color: SLATE });
  });
  y -= Math.ceil(ids.length / 2) * 38 + 18;

  page.drawText("Contact the export desk", { x: MARGIN, y, size: 13, font: bold, color: TEAL });
  page.drawRectangle({ x: MARGIN, y: y - 8, width: 52, height: 2, color: GOLD });
  y -= 26;
  const contact: Array<[string, string]> = [
    ["Email", COMPANY.email],
    ["Phone / WhatsApp", COMPANY.phone],
    ["Request a quote", `${SITE}/contact`],
    ["Head office", COMPANY.registeredAddress],
  ];
  for (const [label, value] of contact) {
    page.drawText(label, { x: MARGIN, y, size: 9, font: bold, color: NAVY });
    y = drawTextBlock({ page, text: value, x: MARGIN + 110, y, maxWidth: PAGE_WIDTH - MARGIN * 2 - 110, font, size: 9, color: SLATE, lineHeight: 12 }) - 5;
  }

  y -= 10;
  page.drawText("How ordering works", { x: MARGIN, y, size: 13, font: bold, color: TEAL });
  page.drawRectangle({ x: MARGIN, y: y - 8, width: 52, height: 2, color: GOLD });
  y -= 26;
  const steps = [
    "Share product, grade, quantity, packing and destination port.",
    "Receive an offer with specification, testing scope and terms in writing.",
    "Confirm sample or specification, payment terms and document checklist.",
    "Plan packing, dispatch and freight for the confirmed order.",
  ];
  steps.forEach((step, index) => {
    page.drawText(`0${index + 1}`, { x: MARGIN, y, size: 9.5, font: bold, color: GOLD });
    page.drawText(step, { x: MARGIN + 22, y, size: 9.5, font, color: SLATE });
    y -= 15;
  });
}

type IndexGroups = Array<[string, Array<{ product: PublicProduct; page: number }>]>;

// Lays out the contents pages. With pdf = null it only counts pages, so product page numbers
// can be computed before anything is drawn.
function layoutIndex(pdf: PDFDocument | null, font: PDFFont, bold: PDFFont, groups: IndexGroups) {
  let pages = 0;
  let page: PDFPage | null = null;
  let y = 0;
  const newPage = () => {
    pages += 1;
    if (pdf) {
      page = pdf.addPage(PAGE_SIZE);
      drawPageHeader(page, bold, font, "CONTENTS");
    }
    y = CONTENT_TOP - 10;
  };
  newPage();
  if (page) (page as PDFPage).drawText("Products in this catalogue", { x: MARGIN, y, size: 18, font: bold, color: NAVY });
  y -= 30;
  for (const [category, items] of groups) {
    if (y < 120) newPage();
    if (page) {
      (page as PDFPage).drawText(category, { x: MARGIN, y, size: 12, font: bold, color: TEAL });
      (page as PDFPage).drawRectangle({ x: MARGIN, y: y - 6, width: 40, height: 1.5, color: GOLD });
    }
    y -= 20;
    for (const { product, page: pageNumber } of items) {
      if (y < 70) newPage();
      if (page) {
        const target = page as PDFPage;
        const title = cleanText(product.title);
        const pageLabel = String(pageNumber);
        target.drawText(title, { x: MARGIN + 10, y, size: 10, font, color: SLATE });
        const titleEnd = MARGIN + 14 + font.widthOfTextAtSize(title, 10);
        const pageX = PAGE_WIDTH - MARGIN - font.widthOfTextAtSize(pageLabel, 10);
        target.drawLine({ start: { x: titleEnd, y: y + 2 }, end: { x: pageX - 6, y: y + 2 }, thickness: 0.4, color: BORDER, dashArray: [1, 2] });
        target.drawText(pageLabel, { x: pageX, y, size: 10, font, color: SLATE });
      }
      y -= 16;
    }
    y -= 10;
  }
  return pages;
}

function drawProductCard(page: PDFPage, top: number, product: PublicProduct, image: PDFImage | null, font: PDFFont, bold: PDFFont) {
  const left = MARGIN;
  const width = PAGE_WIDTH - MARGIN * 2;
  const bottom = top - CARD_HEIGHT + 14;
  page.drawRectangle({ x: left, y: bottom, width, height: CARD_HEIGHT - 14, borderColor: BORDER, borderWidth: 0.75, color: WHITE });

  const pad = 14;
  let y = top - pad - 14;
  page.drawText(cleanText(product.category).toUpperCase(), { x: left + pad, y: y + 2, size: 7.5, font: bold, color: GOLD });
  y -= 18;
  page.drawText(cleanText(product.title), { x: left + pad, y, size: 16, font: bold, color: NAVY });
  y -= 8;

  const imageWidth = 170;
  const imageHeight = 128;
  drawImageBox(page, image, left + pad, y - imageHeight - 6, imageWidth, imageHeight, font, bold);

  const textX = left + pad + imageWidth + 16;
  const textWidth = width - (textX - left) - pad;
  let ty = y - 14;
  if (product.tagline) {
    ty = drawTextBlock({ page, text: product.tagline, x: textX, y: ty, maxWidth: textWidth, font, size: 9, color: MUTED, lineHeight: 12 }) - 4;
  }
  const rows: Array<[string, string | undefined]> = [
    [hsDisplayLabel(product.hs), product.hs || "On request"],
    ["Origin", product.origin || "India"],
    ["MOQ", formatCommercialMoq(product)],
    ["Packing", product.packaging],
    ["Lead time", product.lead],
  ];
  for (const [label, value] of rows) {
    const clean = cleanText(value);
    if (!clean) continue;
    page.drawText(label, { x: textX, y: ty, size: 8, font: bold, color: TEAL });
    const labelColumn = Math.max(78, bold.widthOfTextAtSize(label, 8) + 10);
    const lines = wrapText(clean, textWidth - labelColumn, font, 8.5).slice(0, 2);
    lines.forEach((line, index) => page.drawText(line, { x: textX + labelColumn, y: ty - index * 11, size: 8.5, font, color: SLATE }));
    ty -= Math.max(1, lines.length) * 11 + 4;
  }

  let sy = Math.min(ty, y - imageHeight - 6) - 14;
  // Skip spec rows that repeat the commercial details already shown beside the image.
  const shown = /^(origin|moq|minimum order|packing|packaging|lead ?time|hs( code)?)$/i;
  const specs = (product.specs ?? []).filter(spec => cleanText(spec.label) && cleanText(spec.value) && !shown.test(cleanText(spec.label))).slice(0, 6);
  if (specs.length) {
    page.drawText("Key specifications", { x: left + pad, y: sy, size: 9, font: bold, color: NAVY });
    sy -= 14;
    const colWidth = (width - pad * 2 - 10) / 2;
    specs.forEach((spec, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = left + pad + col * (colWidth + 10);
      const rowY = sy - row * 22;
      page.drawRectangle({ x, y: rowY - 7, width: colWidth, height: 19, color: LIGHT });
      const label = cleanText(spec.label);
      page.drawText(label, { x: x + 6, y: rowY, size: 7.8, font: bold, color: TEAL });
      const valueX = x + 6 + Math.min(110, bold.widthOfTextAtSize(label, 7.8) + 8);
      const value = wrapText(cleanText(spec.value), colWidth - (valueX - x) - 6, font, 7.8)[0] ?? "";
      page.drawText(value, { x: valueX, y: rowY, size: 7.8, font, color: SLATE });
    });
  }

  const linkText = `Full specification sheet: ${SITE}/products/${product.slug}`;
  page.drawText(linkText, { x: left + pad, y: bottom + 12, size: 8, font: bold, color: TEAL });
  const quote = `Quote: ${SITE}/contact`;
  page.drawText(quote, { x: left + width - pad - font.widthOfTextAtSize(quote, 8), y: bottom + 12, size: 8, font, color: MUTED });
}

function drawClosingPage(pdf: PDFDocument, font: PDFFont, bold: PDFFont) {
  const page = pdf.addPage(PAGE_SIZE);
  drawPageHeader(page, bold, font, "TERMS");
  let y = CONTENT_TOP - 10;
  page.drawText("Requesting a quotation", { x: MARGIN, y, size: 18, font: bold, color: NAVY });
  y -= 28;
  y = drawTextBlock({
    page,
    text: `Send the product, grade or specification, quantity, packing, destination port, preferred Incoterm (FOB, CFR, CIF) and any testing or document requirements to ${COMPANY.email}, WhatsApp ${COMPANY.phone}, or the quote form at ${SITE}/contact. The export desk reviews each requirement before quoting.`,
    x: MARGIN,
    y,
    maxWidth: PAGE_WIDTH - MARGIN * 2,
    font,
    size: 10,
    color: SLATE,
    lineHeight: 14,
  });
  y -= 24;
  page.drawText("Catalogue notes", { x: MARGIN, y, size: 13, font: bold, color: TEAL });
  y -= 20;
  drawTextBlock({
    page,
    text: "This catalogue is prepared for preliminary B2B buyer review. Product availability, final grade, origin, packaging, MOQ, lead time, pricing, inspection scope, certificate acceptance and shipment terms are subject to seasonal availability, buyer requirements, destination-country rules and written quotation or proforma invoice confirmation. Specification values are reference data subject to batch confirmation. Product images are indicative and may vary by crop, lot, grade, packing and season.",
    x: MARGIN,
    y,
    maxWidth: PAGE_WIDTH - MARGIN * 2,
    font,
    size: 9,
    color: MUTED,
    lineHeight: 13,
  });
}

export async function GET(req: NextRequest) {
  let products: PublicProduct[];
  try {
    products = sortProducts(await getPublicProducts());
  } catch (error) {
    console.error("Catalogue PDF: public catalogue temporarily unavailable", error);
    return NextResponse.json({ error: "Catalogue temporarily unavailable. Please retry shortly." }, {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "30" },
    });
  }
  if (!products.length) {
    return NextResponse.json({ error: "Catalogue temporarily unavailable. Please retry shortly." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  const pdf = await PDFDocument.create();
  pdf.setTitle("GOPU Exports - Export Product Catalogue");
  pdf.setAuthor(COMPANY.legalName);
  pdf.setSubject("Indian spices, rice, millets, pulses and agricultural products for export");
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const images = await mapLimit(products, 6, product => embedProductImage(pdf, product.image, req.nextUrl.origin, { width: 440, height: 330 }, true));

  const buildGroups = (firstProductPage: number): IndexGroups => {
    const groupsMap = new Map<string, Array<{ product: PublicProduct; page: number }>>();
    products.forEach((product, index) => {
      const list = groupsMap.get(product.category) ?? [];
      list.push({ product, page: firstProductPage + Math.floor(index / CARDS_PER_PAGE) });
      groupsMap.set(product.category, list);
    });
    return [...groupsMap.entries()];
  };
  // Page 1 is the cover; product pages start right after the contents pages.
  const indexPages = layoutIndex(null, font, bold, buildGroups(99));
  const groups = buildGroups(1 + indexPages + 1);

  drawCover(pdf, font, bold, products.length, groups.length);
  layoutIndex(pdf, font, bold, groups);

  for (let index = 0; index < products.length; index += CARDS_PER_PAGE) {
    const page = pdf.addPage(PAGE_SIZE);
    const pageCategories = [...new Set(products.slice(index, index + CARDS_PER_PAGE).map(product => cleanText(product.category).toUpperCase()))];
    drawPageHeader(page, bold, font, pageCategories.join(" / "));
    for (let slot = 0; slot < CARDS_PER_PAGE && index + slot < products.length; slot += 1) {
      drawProductCard(page, CONTENT_TOP - slot * (CARD_HEIGHT + 8), products[index + slot], images[index + slot], font, bold);
    }
  }

  drawClosingPage(pdf, font, bold);

  const pages = pdf.getPages();
  pages.forEach((pdfPage, index) => {
    if (index > 0) drawPageFooter(pdfPage, font, bold, index + 1, pages.length);
  });

  const bytes = await pdf.save();
  const body = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="gopu-exports-catalogue.pdf"',
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
