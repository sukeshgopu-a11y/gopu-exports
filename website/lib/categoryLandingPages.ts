import { COMPANY } from "./company";

export type CategoryLandingPage = {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  keywords: string[];
  productCategory?: string;
  relatedGuides?: { title: string; href: string }[];
  relatedProducts?: { title: string; slug: string }[];
  sections: { heading: string; body: string }[];
};

export const CATEGORY_LANDING_PAGES: CategoryLandingPage[] = [
  {
    slug: "spice-powder-exporter-india",
    title: "Spice Powder Exporter from India",
    eyebrow: "Ground spices and blends for international buyers",
    description: "Indian chilli powder, turmeric powder and spice blends for importers and B2B food businesses. Review mesh, ingredients, packing and export requirements.",
    productCategory: "Spice Powders & Blends",
    keywords: ["Indian spice powder exporter", "chilli powder exporter India", "turmeric powder exporter India"],
    relatedProducts: [{ title: "Red Chilli Powder", slug: "red-chilli-powder" }, { title: "Turmeric Powder", slug: "turmeric-powder" }, { title: "Garam Masala", slug: "garam-masala" }, { title: "Coriander Powder", slug: "coriander-powder" }],
    relatedGuides: [{ title: "Whole Indian spices", href: "/export/spice-exporters-from-india" }, { title: "Company verification", href: "/company-verification" }],
    sections: [
      { heading: "Match the powder to its food application", body: "Chilli powder enquiries should state heat, colour and mesh requirements. Turmeric powder enquiries should identify curcumin, colour, moisture and mesh requirements. For coriander powder, specify aroma, fineness and purity expectations. These are buyer-requested parameters, not guaranteed catalogue values; the offered batch must be confirmed against an agreed specification." },
      { heading: "Agree blend composition before packing", body: "For garam masala and other blends, provide a recipe or target ingredient list, intended use and allergen requirements. GOPU Exports works through partner processing and white-label arrangements. Recipe approval, ingredient declarations, samples and minimum production quantities must be agreed before an order proceeds." },
      { heading: "Bulk bags or buyer-brand packs", body: "Provide the net pack weight, liner or barrier requirements, label language and artwork responsibilities. Bulk and retail formats have different filling, labelling and order-quantity requirements. Shelf life, storage instructions and loading plans are confirmed for the product and packaging offered." },
      { heading: "Testing, documentation and quotation", body: "Send the destination country, port and requested laboratory panel or inspection scope to our Hyderabad buyer desk. Testing provider availability, sample needs, charges and turnaround must be confirmed in the quotation. Company identifiers do not certify product quality, and a generic report cannot replace documentation for the agreed batch." },
    ],
  },
  {
    slug: "agricultural-exporter-hyderabad-telangana",
    relatedGuides: [{ title: "Indian spice exports", href: "/export/spice-exporters-from-india" }, { title: "Spice powders for your market", href: "/export/spice-powder-exporter-india" }, { title: "Verify GOPU Exports", href: "/company-verification" }],
    title: "Agricultural Exporter in Hyderabad, Telangana",
    eyebrow: "Hyderabad head office · International B2B exports",
    description: "GOPU Exports is an agricultural export company in Hyderabad, Telangana, supplying Indian spices, turmeric, rice and millets to international buyers.",
    keywords: ["agricultural exporter Hyderabad", "spice exporter Telangana", "turmeric exporter Telangana"],
    relatedProducts: [{ title: "Turmeric Powder", slug: "turmeric-powder" }, { title: "Sona Masoori Rice", slug: "sona-masoori-rice" }, { title: "Red Chilli", slug: "red-chilli" }],
    sections: [
      { heading: "A Hyderabad contact for your Indian imports", body: "Gopu Exports Private Limited operates its head office at Surya Arcade, ECIL, Hyderabad, Telangana. International importers, distributors and food businesses can contact our export team to discuss Indian agricultural products, packing formats and commercial quotations. Company identifiers and verification information are available on our company verification page." },
      { heading: "Turmeric from Telangana", body: "Our catalogue includes turmeric powder with Nizamabad listed as its origin. For a turmeric quotation, specify the form, intended use, curcumin requirement, moisture limit, mesh size if powdered, packing and destination. Requested quality values need to be agreed in writing and confirmed for the offered batch; regional origin alone does not establish quality." },
      { heading: "Rice and millet export requirements", body: "Buyers considering Sona Masoori rice or Telangana-origin millet products should identify the exact variety, processing style, grain specifications and required packing. Include total quantity and destination port so the export team can review the order and shipment requirements. Availability and origin are confirmed for the product offered in the quotation." },
      { heading: "Discuss an export order with our team", body: "Start with your company name, destination country, product and quantity. Add your preferred delivery timing, packaging and testing needs. Samples, inspection scope, payment terms and freight arrangements are confirmed during the quotation process. Business visits are by arrangement; contact the team before travelling." },
      { heading: "Verify the company before you buy", body: "Gopu Exports Private Limited publishes its IEC, CIN and GST details for buyer due diligence. International buyers can review the company verification page and use the Hyderabad head-office contact details before sharing purchase requirements or commercial documents." },
    ],
  },
  {
    slug: "andhra-pradesh-chilli-rice-exports",
    title: "Andhra Pradesh Chilli & Rice Exports",
    eyebrow: "Indian product origins · International importers",
    description: "Import Guntur chilli and Andhra Pradesh-origin rice through GOPU Exports. Review grades, packing and export requirements with our Hyderabad team.",
    keywords: ["Guntur chilli exporter", "Andhra Pradesh rice exports", "Andhra Pradesh agricultural exports"],
    relatedProducts: [{ title: "Guntur Red Chilli", slug: "red-chilli" }, { title: "Sona Masoori Rice", slug: "sona-masoori-rice" }, { title: "Non-Basmati Rice", slug: "non-basmati-rice" }],
    sections: [
      { heading: "Guntur chilli for overseas buyers", body: "GOPU Exports lists Guntur red chilli in its Indian export catalogue. Importers can request whole chilli or discuss powder requirements for food-service, processing and retail channels. Specify variety, stem preference, heat, colour, moisture and packing. Final grade and laboratory parameters must match the buyer-approved specification for the order." },
      { heading: "Rice from Andhra Pradesh", body: "The catalogue includes non-basmati and Sona Masoori rice with Andhra Pradesh among the listed origins. For an accurate enquiry, state the variety, raw or processed form, broken-grain limit, moisture, bag size and order quantity. The offered origin, grade and availability are confirmed before commercial agreement." },
      { heading: "Packing and shipment decisions", body: "Dry chilli and rice have different handling and packaging needs. Share your destination port, packaging preference, label requirements and inspection checklist. We review the shipment plan and quote the agreed scope. Port selection and freight arrangements depend on product readiness, carrier availability and destination; they are not fixed by the growing region." },
      { heading: "One export contact in Hyderabad", body: "GOPU Exports is headquartered in Hyderabad, Telangana. This page describes Andhra Pradesh product origins, not an Andhra Pradesh office. Overseas buyers can send a single enquiry covering product specifications, volumes and destination requirements, then review company information and quotation terms with our team." },
    ],
  },

  {
    slug: "rice-exporters-from-india",
    title: "Indian Rice Exporter – 1121 Basmati & IR64",
    eyebrow: "Indian Rice Exports",
    productCategory: "Rice & Grains",
    description: "Compare 1121 Basmati, IR64 and Sona Masoori rice from India. Choose raw, steam or parboiled rice and request a bulk quote by bag size and port.",
    relatedProducts: [
      { title: "1121 Basmati rice", slug: "basmati-1121-rice" },
      { title: "IR64 non-basmati rice", slug: "non-basmati-rice" },
      { title: "Sona Masoori rice", slug: "sona-masoori-rice" },
    ],
    relatedGuides: [{ title: "Rice grades and packing checklist", href: "/blog/rice-export-from-india-varieties-packaging-buyer-checklist" }, { title: "Rice and food quality checks", href: "/resources/quality-control" }, { title: "Export documentation", href: "/resources/documentation-support" }],
    keywords: ["rice exporters from India", "basmati rice export", "Indian rice suppliers"],
    sections: [
      { heading: "Which rice fits your order?", body: "For extra-long grains that stay separate in biryani, ask for 1121 Basmati and specify how you want it processed. For long-grain non-basmati rice, compare white and parboiled IR64. If your customers prefer a lighter, medium-grain rice for everyday cooking, request Sona Masoori." },
      { heading: "Compare samples before you select a lot", body: "Ask the supplier to identify the variety, crop year and milling process for each sample. Check the raw grain length and broken percentage. Cook both samples with the same soaking time, water ratio and method, then compare elongation, texture and aroma." },
      { heading: "What should a bulk rice quote include?", body: "For an IR64 enquiry, for example, specify white or parboiled rice, maximum broken grain and moisture percentages, tonnes required, net bag weight and destination port. Ask each exporter to quote on the same freight basis and identify any extra cost for printed bags or inspection." },
      { heading: "Check the lot before approving the order", body: "Give us the processing style, maximum broken percentage, moisture limit, grain-length requirement, and bag size. If you require a sample or test report, ask that both carry the same lot reference and agree the destination-specific documentation before booking." },
      { heading: "Packing and freight", body: "Share the destination port, quantity, packing format and preferred Incoterm. Shipment mode and minimum order size are separate and are confirmed for the proposed order." },
    ],
  },
  {
    slug: "spice-exporters-from-india",
    relatedProducts: [{ title: "Red Chilli", slug: "red-chilli" }, { title: "Turmeric Fingers", slug: "turmeric-fingers" }, { title: "Cumin Seeds", slug: "cumin-seeds" }, { title: "Chilli Powder", slug: "red-chilli-powder" }, { title: "Turmeric Powder", slug: "turmeric-powder" }],
    relatedGuides: [{ title: "Importing spices in bulk", href: "/blog/how-to-import-indian-spices-in-bulk" }, { title: "Spice powders and blends", href: "/export/spice-powder-exporter-india" }, { title: "Our Hyderabad export office", href: "/export/agricultural-exporter-hyderabad-telangana" }],
    title: "Indian Spice Exporter – Chilli, Turmeric & Cumin",
    eyebrow: "Indian Spice Supply",
    productCategory: "Spices",
    description: "Request bulk Indian whole spices, including red chilli, turmeric fingers, cumin and coriander. Confirm grade, packing and batch testing before ordering.",
    keywords: ["spice exporters from India", "Indian spices export", "bulk spice suppliers"],
    sections: [
      { heading: "Spice categories for importers", body: "Indian spice enquiries often include whole spices, powder spices, spice blends, and private label packs. Buyers should specify grade, moisture, colour, mesh size, purity, and testing requirements." },
      { heading: "Chilli and turmeric requirements", body: "For Guntur chilli, state the required variety, heat, colour, stem preference and moisture. For turmeric powder, include curcumin requirements, mesh size and intended use. Request the testing scope needed for your destination; lab values and treatment requirements must be agreed for the offered product and order." },
      { heading: "Compare quotes against the same specification", body: "For whole chilli, include the variety, heat in SHU if required, colour in ASTA if required and whether stems are allowed. For turmeric fingers, specify curcumin and moisture. Agree the lot reference, test scope and any label or allergen requirements before releasing packing artwork or confirming dispatch." },
    ],
  },
  {
    slug: "millet-suppliers-india",
    title: "Millet Exporter from India – Bajra & Ragi",
    eyebrow: "Indian Millet Exports",
    productCategory: "Millets",
    description: "Compare Indian pearl millet (bajra), finger millet (ragi) and foxtail millet for bulk import. Specify the grain form, packing and destination for a quote.",
    relatedProducts: [
      { title: "Pearl millet (bajra)", slug: "pearl-millet" },
      { title: "Finger millet (ragi)", slug: "finger-millet" },
      { title: "Foxtail millet", slug: "foxtail-millet" },
    ],
    relatedGuides: [
      { title: "Millet types and food uses", href: "/blog/indian-millets-export-types-uses-global-demand" },
      { title: "Bulk order checklist", href: "/resources/bulk-orders" },
    ],
    keywords: ["millet export from India", "millet exporter India", "millet suppliers India", "Indian millets export", "bulk millet supplier"],
    sections: [
      { heading: "Bajra, ragi or foxtail millet?", body: "For flatbread flour, ask for pearl millet (bajra) and specify whether your mill needs whole grain. For porridge or a malt mix, compare finger millet (ragi) by colour and milling requirements. For a ready-to-cook grain pack, ask about dehulled foxtail millet and check the texture of a cooked sample." },
      { heading: "What to check in a millet sample", body: "Agree on limits for moisture, foreign matter and damaged grains. For dehulled millet, ask how much hull remains and what percentage of kernels are broken. If buying flour, specify the grind and ask for the milling date and storage instructions for the proposed pack." },
      { heading: "Packing and shipment", body: "Whole millets are commonly shipped in 25 kg or 50 kg PP or jute bags, with private-label retail packs discussed on request. Container loading, palletisation and fumigation needs are confirmed against the destination port and buyer requirements." },
      { heading: "HS codes and documents", body: "Whole millets generally fall under HS heading 1008 (sub-heading 1008.29 for millets other than seed for sowing), while sorghum falls under heading 1007. The final HS code, phytosanitary certificate, certificate of origin and any lab testing are confirmed for each product and destination before quotation." },
    ],
  },
  {
    slug: "fresh-vegetables-exporters-india",
    title: "Fresh Vegetables Exporters India",
    eyebrow: "Fresh Produce Exports",
    productCategory: "Fresh Vegetables",
    description: "Plan fresh vegetable exports from India with carton packing, grading, pre-dispatch checks, and shipment coordination.",
    keywords: ["fresh vegetables exporters India", "Indian vegetable export", "fresh onion exporters"],
    sections: [
      { heading: "Fresh vegetable exports", body: "Fresh produce enquiries should mention product, variety, size grade, quantity, packing, target shipment week, and destination-country document needs." },
      { heading: "Handling and transit planning", body: "Carton strength, ventilation, maturity, temperature, and transit route affect arrival quality. Buyers should plan fresh shipments earlier than dry commodity orders." },
    ],
  },
  {
    slug: "indian-agricultural-products-exporters",
    title: "Indian Agricultural Products Exporters",
    eyebrow: "Indian Agricultural Exports",
    description: "Import Indian agricultural products across spices, rice, grains, millets, fruits, vegetables, and processed food categories.",
    keywords: ["Indian agricultural products exporters", "agri commodity suppliers India", "Indian food products export company"],
    sections: [
      { heading: "Indian agricultural export supply", body: "GOPU Exports handles structured enquiries for agricultural commodities where buyers need product clarity, packing support, documentation, and shipment coordination." },
      { heading: "Best way to enquire", body: "Send product name, grade, quantity, packing, destination, incoterm, and document requirements. For unlisted products, use the Others option in the enquiry form." },
    ],
  },
  {
    slug: "apeda-products-exporters-india",
    title: "Agricultural Product Categories: APEDA Buyer Guide",
    eyebrow: "APEDA Category Products",
    description: "Indian agricultural and processed food export categories: product selection and documentation information for international buyers.",
    keywords: ["APEDA products exporters India", "APEDA product catalogue", "Indian agri product exporters"],
    sections: [
      { heading: "APEDA product category alignment", body: "APEDA official categories include fruits and vegetables and their products, cereal and cereal products, groundnuts and nuts, pickles, papads and chutneys, guar gum, herbal and medicinal plants, floriculture, and other processed food categories." },
      { heading: "GOPU Exports registrations", body: `Our APEDA RCMC number is ${COMPANY.apedaRcmc}. For spices and spice products, our Spices Board of India registration number is ${COMPANY.spicesBoardCres}. For a quote, share the variety, grade, packing, quantity, destination and documents you need.` },
    ],
  },
  {
    slug: "spice-board-products-exporters-india",
    title: "Indian Spice Categories: Buyer Guide",
    eyebrow: "Spices Board of India",
    productCategory: "Spices",
    description: "Import Indian spice products with specification-led discussions for global importers, processors, and private label buyers.",
    keywords: ["Spice Board products exporters India", "Spices Board India products", "Indian spice suppliers"],
    sections: [
      { heading: "Spice exporter registration", body: `GOPU Exports is registered with the Spices Board of India as a merchant exporter of spices and spice products. Our Certificate of Registration as Exporter of Spices (CRES) number is ${COMPANY.spicesBoardCres}. Please confirm testing and documentation requirements for each shipment before ordering.` },
      { heading: "Trade-ready spice quotes", body: "A professional spice quote should include grade, form, quality values, packing, quantity, destination, and testing requirements where applicable." },
    ],
  },
];

export function getCategoryLandingPage(slug: string) {
  return CATEGORY_LANDING_PAGES.find((page) => page.slug === slug) ?? null;
}

