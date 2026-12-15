function publicProfileUrl(value: string, host: string) {
  try { const url = new URL(value); return url.protocol === "https:" && [host, "www." + host].includes(url.hostname) && !/^\/(search|searches)(\/|$)/i.test(url.pathname) && url.pathname !== "/" ? url.toString() : ""; } catch { return ""; }
}

export const COMPANY = {
  name: "GOPU Exports",
  legalName: "Gopu Exports Private Limited",
  email: "admin@gopuexports.com",
  phone: "+91 9618991917",
  phoneHref: "tel:+919618991917",
  whatsapp: "https://wa.me/919618991917",
  founderPerson: "Bala Reddy Gopu",
  founderTitle: "Founder",
  contactPerson: "Sukesh Reddy",
  contactTitle: "Chief Executive Officer (CEO)",
  iec: "AAMCG8793P",
  cin: "U46909TS2026PTC212867",
  gst: "36AAMCG8793P1ZE",
  apedaRcmc: "RCMC/APEDA/37326/2026-2027",
  fssaiCentral: "13626999000940",
  spicesBoardCres: "CRES/SBCB/30424/2026-2027",
  registeredAddress:
    "Gopu Exports Private Limited, 2nd Floor, Surya Arcade, Door No. 1-9-388, Kushaiguda Road, ECIL, Hyderabad - 500062, Telangana, India",
  landmark: "Landmark: Above Jawed Habib, next to ICICI Home Finance.",
  hq: {
    label: "HQ",
    address:
      "Gopu Exports Private Limited, 2nd Floor, Surya Arcade, Door No. 1-9-388, Kushaiguda Road, ECIL, Hyderabad - 500062, Telangana, India",
  },
  factory: {
    label: "Partner Operations",
    address:
      "Kanchanpally Village, Raghunathpally Mandal, Jangaon District, Telangana - 506244, India",
  },
  australia: {
    entityName: "GOPU GROUP PTY LTD",
    abn: "13 673 343 952",
    status: "Active from 04 Dec 2023",
    entityType: "Australian Private Company",
    location: "NSW 2010",
    note: "Australian entity details are publicly verifiable through ABN Lookup.",
    sourceUrl: "https://abr.business.gov.au/ABN/View?abn=13673343952",
  },
  verifiedIdentifiers: [
    { label: "IEC", value: "AAMCG8793P", status: "Verified" },
    { label: "CIN", value: "U46909TS2026PTC212867", status: "Verified" },
    { label: "GST", value: "36AAMCG8793P1ZE", status: "Verified" },
  ],
  social: {
    linkedin: publicProfileUrl(process.env.NEXT_PUBLIC_LINKEDIN_URL ?? "https://www.linkedin.com/company/gopu-exports/", "linkedin.com"),
    facebook: publicProfileUrl(process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "", "facebook.com"),
    instagram: publicProfileUrl(process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "https://www.instagram.com/gopu_exports/", "instagram.com"),
  },
};

export const publicIdentifiers = [
  ...COMPANY.verifiedIdentifiers,
  { label: "APEDA RCMC", value: COMPANY.apedaRcmc, status: "Issued" },
  { label: "FSSAI Central", value: COMPANY.fssaiCentral, status: "Issued" },
  { label: "Spices Board of India (CRES)", value: COMPANY.spicesBoardCres, status: "Verified against certificate" },
];
