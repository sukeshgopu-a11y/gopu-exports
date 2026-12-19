import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import ConditionalLayout from "@/components/ConditionalLayout";
import { COMPANY, publicIdentifiers } from "@/lib/company";

export const metadata: Metadata = {
  title: {
    default: "GOPU Exports | Indian Agricultural & Spice Exporter",
    template: "%s | GOPU Exports",
  },
  description:
    "GOPU Exports is a Hyderabad-based Indian agricultural export company supplying spices, rice and selected food products to international importers, distributors and B2B buyers.",
  metadataBase: new URL("https://gopuexports.com"),
  icons: {
    icon: [
      { url: "/favicon.ico?v=4" },
      { url: "/icon.png?v=4", type: "image/png", sizes: "512x512" },
    ],
    shortcut: [{ url: "/favicon.ico?v=4" }],
    apple: [{ url: "/apple-touch-icon.png?v=4", sizes: "180x180", type: "image/png" }],
  },
  applicationName: "GOPU Exports",
  // Search engine ownership tokens (Google Search Console, Bing Webmaster Tools).
  // Set GOOGLE_SITE_VERIFICATION / BING_SITE_VERIFICATION in Vercel; unset values emit nothing.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://gopuexports.com",
    siteName: "GOPU Exports",
    title: "GOPU Exports | Indian Agricultural & Spice Exporter",
    description:
      "GOPU Exports is a Hyderabad-based Indian agricultural export company supplying spices, rice and selected food products to international importers, distributors and B2B buyers.",
    images: [
      {
        url: "/logos/og-image.png",
        width: 1200,
        height: 630,
        alt: "GOPU Exports Indian agri commodities export company",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GOPU Exports | Indian Agricultural & Spice Exporter",
    description: "GOPU Exports is a Hyderabad-based Indian agricultural export company supplying spices, rice and selected food products to international importers, distributors and B2B buyers.",
    images: ["/logos/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://gopuexports.com/#organization",
  name: COMPANY.name,
  legalName: COMPANY.legalName,
  url: "https://gopuexports.com",
  logo: "https://gopuexports.com/logos/gopu-exports-logo-full.webp",
  email: COMPANY.email,
  telephone: COMPANY.phone,
  taxID: COMPANY.gst,
  identifier: publicIdentifiers.map(({ label, value }) => ({
    "@type": "PropertyValue",
    name: label,
    value,
  })),
  description:
    "GOPU Exports is a Hyderabad-based Indian agricultural export company supplying spices, rice and selected food products to international importers, distributors and B2B buyers.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "2nd Floor, Surya Arcade, Door No. 1-9-388, Kushaiguda Road, ECIL",
    addressLocality: "Hyderabad",
    postalCode: "500062",
    addressRegion: "Telangana",
    addressCountry: "IN",
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "sales",
      email: COMPANY.email,
      telephone: COMPANY.phone,
      availableLanguage: ["English"],
    },
  ],
  // Official company accounts and the verified supplier profile that links back here.
  sameAs: [
    COMPANY.social.linkedin,
    COMPANY.social.instagram,
    "https://www.tridge.com/trade-hub/companies/onpsQwaBbDpNeRNDUEDR447aKxtqTq7daKuCF4",
  ].filter(Boolean),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ConditionalLayout>{children}</ConditionalLayout>
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c") }}
        />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

