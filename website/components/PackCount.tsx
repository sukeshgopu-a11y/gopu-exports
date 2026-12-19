"use client";

import { useState } from "react";
import type { GuideLabels } from "@/lib/importGuides";
import { packCount } from "@/lib/packCount";

type Labels = Pick<GuideLabels, "pack" | "example" | "kg" | "grams" | "full" | "remaining" | "invalid">;

export default function PackCount({ labels }: { labels: Labels }) {
  const [order, setOrder] = useState("1000");
  const [size, setSize] = useState("25000");
  const result = packCount(order, size);
  const inputStyle = "mt-2 block w-full min-w-0 rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-base font-semibold text-slate-900";
  return (
    <section className="mt-8 rounded-2xl border border-[#BDDCE3] bg-[#EFF9FB] p-5 sm:p-7">
      <h2 className="text-xl font-bold text-slate-900">{labels.pack}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-700">{labels.example}</p>
      <div className="mt-4 grid items-end gap-4 sm:grid-cols-2">
        <label className="min-w-0 text-sm font-semibold">{labels.kg}
          <input inputMode="numeric" maxLength={9} dir="ltr" className={inputStyle} value={order} onChange={e => setOrder(e.target.value)} />
        </label>
        <label className="min-w-0 text-sm font-semibold">{labels.grams}
          <input inputMode="numeric" maxLength={9} dir="ltr" className={inputStyle} value={size} onChange={e => setSize(e.target.value)} />
        </label>
      </div>
      <output aria-live="polite" className="mt-5 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
        {result ? <>
          <span>{labels.full} <bdi className="ms-2 text-xl font-bold text-[#075C70]">{result.full}</bdi></span>
          <span>{labels.remaining} <bdi className="ms-2 text-xl font-bold text-[#075C70]">{result.remaining}</bdi></span>
        </> : <span className="text-red-800">{labels.invalid}</span>}
      </output>
    </section>
  );
}
