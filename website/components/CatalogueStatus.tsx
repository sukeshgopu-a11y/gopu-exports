import Link from "next/link";

export function CatalogueLoading() {
  return <p role="status" className="mt-5 text-sm text-slate-600">Loading products…</p>;
}

export function CatalogueUnavailable() {
  return <p role="status" className="mt-5 text-sm text-slate-700">The live catalogue is temporarily unavailable. <Link href="/contact" className="font-semibold underline">Send your product requirements</Link> and our team can help.</p>;
}
