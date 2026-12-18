import sharp from "sharp";
import { rgb, type PDFDocument, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";

// Shared PDF layout helpers for product specification sheets and the export catalogue.
export const PAGE_SIZE: [number, number] = [595.28, 841.89];
export const PAGE_WIDTH = PAGE_SIZE[0];
export const PAGE_HEIGHT = PAGE_SIZE[1];
export const MARGIN = 42;
export const TOP_Y = PAGE_HEIGHT - 116;
export const BOTTOM_Y = 72;
export const NAVY = rgb(0.03, 0.1, 0.17);
export const TEAL = rgb(0.05, 0.46, 0.56);
export const GOLD = rgb(0.91, 0.55, 0.05);
export const SLATE = rgb(0.28, 0.34, 0.44);
export const MUTED = rgb(0.45, 0.52, 0.62);
export const LIGHT = rgb(0.95, 0.98, 0.99);
export const BORDER = rgb(0.83, 0.88, 0.92);
export const WHITE = rgb(1, 1, 1);

export function cleanText(value: unknown, fallback = "") {
  return String(value ?? fallback)
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2264/g, "<=")
    .replace(/\u2265/g, ">=")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function asList(value?: string[]) {
  return (value ?? []).map((item) => cleanText(item)).filter(Boolean);
}

export function wrapText(text: string, maxWidth: number, font: PDFFont, size: number) {
  const words = cleanText(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= maxWidth) {
      current = next;
      continue;
    }
    if (current) lines.push(current);
    current = word;
  }

  if (current) lines.push(current);
  return lines;
}

export function drawTextBlock({
  page,
  text,
  x,
  y,
  maxWidth,
  font,
  size,
  color,
  lineHeight,
}: {
  page: PDFPage;
  text: string;
  x: number;
  y: number;
  maxWidth: number;
  font: PDFFont;
  size: number;
  color: RGB;
  lineHeight: number;
}) {
  let cursor = y;
  for (const line of wrapText(text, maxWidth, font, size)) {
    page.drawText(line, { x, y: cursor, size, font, color });
    cursor -= lineHeight;
  }
  return cursor;
}

// Image fetches are limited to the site itself and the catalogue's image hosts, so a spoofed
// Host header or an edited image path cannot make the server request arbitrary URLs.
const SITE_ORIGIN = "https://gopuexports.com";
const TRUSTED_IMAGE_HOSTS = [/^gopuexports\.com$/, /^www\.gopuexports\.com$/, /^[a-z0-9-]+\.supabase\.co$/, /^images\.unsplash\.com$/, /^res\.cloudinary\.com$/];

function isLocalOrigin(origin: string) {
  try {
    const { hostname } = new URL(origin);
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

export function resolveTrustedImageUrl(imageSrc: string, requestOrigin: string) {
  try {
    if (imageSrc.startsWith("/") && !imageSrc.startsWith("//")) {
      // Local development serves /public itself; everywhere else use the canonical site.
      const base = process.env.NODE_ENV !== "production" && isLocalOrigin(requestOrigin) ? requestOrigin : SITE_ORIGIN;
      return new URL(imageSrc, base).toString();
    }
    const url = new URL(imageSrc);
    if (url.protocol !== "https:" || !TRUSTED_IMAGE_HOSTS.some(pattern => pattern.test(url.hostname))) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export async function embedProductImage(pdf: PDFDocument, imageSrc: string | undefined, origin: string, maxSize = { width: 1200, height: 900 }, alwaysCompress = false) {
  if (!imageSrc) return null;

  try {
    const imageUrl = resolveTrustedImageUrl(imageSrc, origin);
    if (!imageUrl) return null;
    const response = await fetch(imageUrl, {
      headers: { Accept: "image/jpeg,image/png,image/webp,image/avif,*/*" },
      cache: "no-store",
    });
    if (!response.ok) return null;

    const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
    const bytes = new Uint8Array(await response.arrayBuffer());

    // Embed JPG/PNG as-is unless the caller wants every image recompressed (e.g. the full catalogue).
    if (!alwaysCompress) {
      try {
        if (contentType.includes("jpeg") || contentType.includes("jpg") || /\.jpe?g($|\?)/i.test(imageUrl)) {
          return await pdf.embedJpg(bytes);
        }
        if (contentType.includes("png") || /\.png($|\?)/i.test(imageUrl)) {
          return await pdf.embedPng(bytes);
        }
      } catch {
        // Some storage objects have a .jpg extension but contain WebP/AVIF bytes.
        // Convert below so dashboard-uploaded product images still render in PDFs.
      }
    }

    const jpeg = await sharp(bytes)
      .rotate()
      .resize({ ...maxSize, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: alwaysCompress ? 70 : 84 })
      .toBuffer();
    return await pdf.embedJpg(jpeg);
  } catch (error) {
    console.error("Product PDF image embed failed", { imageSrc, error });
    return null;
  }
}

export function drawSectionTitle(page: PDFPage, y: number, title: string, bold: PDFFont) {
  page.drawText(cleanText(title), { x: MARGIN, y, size: 14.5, font: bold, color: TEAL });
  page.drawRectangle({ x: MARGIN, y: y - 8, width: 62, height: 2, color: GOLD });
  return y - 24;
}

export function drawKeyValue(page: PDFPage, font: PDFFont, bold: PDFFont, y: number, label: string, value?: string, width = PAGE_WIDTH - MARGIN * 2) {
  const cleanValue = cleanText(value);
  if (!cleanValue) return y;

  const labelWidth = 145;
  const valueWidth = width - labelWidth;
  const valueLines = wrapText(cleanValue, valueWidth - 18, font, 8.7);
  const rowHeight = Math.max(28, valueLines.length * 11 + 13);

  page.drawRectangle({ x: MARGIN, y: y - rowHeight + 8, width: labelWidth, height: rowHeight, color: LIGHT, borderColor: BORDER, borderWidth: 0.5 });
  page.drawRectangle({ x: MARGIN + labelWidth, y: y - rowHeight + 8, width: valueWidth, height: rowHeight, color: WHITE, borderColor: BORDER, borderWidth: 0.5 });
  page.drawText(cleanText(label), { x: MARGIN + 9, y: y - 8, size: 8.5, font: bold, color: TEAL });

  let textY = y - 8;
  for (const line of valueLines) {
    page.drawText(line, { x: MARGIN + labelWidth + 10, y: textY, size: 8.7, font, color: SLATE });
    textY -= 11;
  }
  return y - rowHeight;
}

export function drawImageBox(page: PDFPage, image: PDFImage | null, x: number, y: number, width: number, height: number, font: PDFFont, bold: PDFFont) {
  page.drawRectangle({ x, y, width, height, color: rgb(0.96, 0.98, 0.99), borderColor: BORDER, borderWidth: 0.75 });
  if (!image) {
    page.drawText("Product image", { x: x + 24, y: y + height / 2 + 7, size: 10, font: bold, color: TEAL });
    page.drawText("Available from uploaded catalogue image", { x: x + 24, y: y + height / 2 - 9, size: 8, font, color: MUTED });
    return;
  }

  const scale = Math.min((width - 14) / image.width, (height - 14) / image.height);
  const imageWidth = image.width * scale;
  const imageHeight = image.height * scale;
  page.drawImage(image, {
    x: x + (width - imageWidth) / 2,
    y: y + (height - imageHeight) / 2,
    width: imageWidth,
    height: imageHeight,
  });
}

export function drawBullets(page: PDFPage, y: number, items: string[], font: PDFFont, bold: PDFFont, title: string) {
  if (!items.length) return y;
  y = drawSectionTitle(page, y, title, bold);
  for (const item of items) {
    const lines = wrapText(item, PAGE_WIDTH - MARGIN * 2 - 18, font, 9.5);
    page.drawText("-", { x: MARGIN + 4, y, size: 9.5, font: bold, color: TEAL });
    let lineY = y;
    for (const line of lines) {
      page.drawText(line, { x: MARGIN + 18, y: lineY, size: 9.5, font, color: SLATE });
      lineY -= 13;
    }
    y = lineY - 3;
  }
  return y - 10;
}

