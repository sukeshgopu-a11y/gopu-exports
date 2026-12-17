"use client";

import Link from "next/link";

export function CatalogueLoading() {
  return <p role="status" className="mt-5 text-sm text-slate-600">Loading products…</p>;
}

export function CatalogueUnavailable() {
  return (
    <div className="mt-5 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
      <p role="status">The live catalogue is temporarily unavailable. <Link href="/contact" className="font-semibold underline">Send your product requirements</Link> and our team can help.</p>
      <button type="button" onClick={() => window.location.reload()} className="mt-3 rounded-lg bg-[#0E7490] px-4 py-2 font-semibold text-white hover:bg-[#0A5A70]">Retry catalogue</button>
    </div>
  );
}
