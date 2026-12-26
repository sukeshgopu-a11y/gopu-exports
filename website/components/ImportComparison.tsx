import Link from "next/link";
import { COMPANY } from "@/lib/company";
import { GUIDE_SLUGS, IMPORT_COMPARISONS, LABELS, LANGUAGES, TRANSLATIONS, guidePath, type GuideSlug, type Language } from "@/lib/importGuides";
import PackCount from "./PackCount";

type Props = { slug: GuideSlug; lang: Language };
const linkStyle = "font-semibold text-[#075C70] underline underline-offset-4";

export function GuideLanguages({ slug, lang }: Props) {
  return (
    <nav aria-label={LABELS[lang].language} className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
      <span className="font-bold text-slate-600">{LABELS[lang].language}</span>
      {(["en", ...TRANSLATIONS] as const).map(key => key === lang ?
        <span key={key} lang={LANGUAGES[key].tag} aria-current="page" className="font-bold">{LANGUAGES[key].name}</span> :
        <Link key={key} href={guidePath(slug, key)} prefetch={false} hrefLang={LANGUAGES[key].tag}
          lang={LANGUAGES[key].tag} className={linkStyle}>{LANGUAGES[key].name}</Link>
      )}
    </nav>
  );
}

export default function ImportComparison({ slug, lang, catalogue }: Props & {
  catalogue: { slug: string; title: string }[];
}) {
  const guide = IMPORT_COMPARISONS[lang][slug];
  const ui = LABELS[lang];
  // Translated pages use this comparison directly beneath their page H1.
  const RowHeading = lang === "en" ? "h3" : "h2";
  const visible = new Map(catalogue.map(item => [item.slug, item.title]));
  return (
    <section id="compare" className="mb-10">
      {lang === "en" && <>
        <h2 className="text-2xl font-black">{guide.title}</h2>
        <p className="mt-2 text-slate-700">{guide.desc}</p>
      </>}
      <div className="mt-5 overflow-hidden rounded-2xl border border-[#D9E2EC] bg-white">
        <div className="hidden grid-cols-[1fr_1.35fr_1.65fr] gap-6 bg-[#0A293D] px-6 py-4 text-sm font-bold text-white md:grid" aria-hidden="true">
          <span>{ui.option}</span><span>{ui.use}</span><span>{ui.spec}</span>
        </div>
        {guide.rows.map(row => {
          const product = visible.get(row.slug);
          return (
            <div key={row.slug} className="grid gap-4 border-b border-[#D9E2EC] p-5 text-[15px] leading-7 last:border-0 md:grid-cols-[1fr_1.35fr_1.65fr] md:gap-6 md:p-6">
              <div>
                <RowHeading className="text-lg font-bold">{row.name}</RowHeading>
                {product && <Link href={`/contact?product=${encodeURIComponent(product)}`} prefetch={false}
                  className={linkStyle + " mt-2 inline-block text-sm"}>{ui.quote}<span className="sr-only"> {row.name}</span></Link>}
              </div>
              <p className="text-slate-700"><strong className="block md:sr-only">{ui.use}</strong>{row.use}</p>
              <p className="text-slate-700"><strong className="block md:sr-only">{ui.spec}</strong>{row.spec}</p>
            </div>
          );
        })}
      </div>
      <h2 className="mt-7 text-xl font-bold">{ui.check}</h2>
      <p className="mt-2 max-w-4xl leading-7 text-slate-700">{guide.note}</p>
      <PackCount labels={ui} />
      <div className="mt-7">
        <h2 className="text-xl font-bold">{ui.review}</h2>
        <p className="mt-2 max-w-4xl leading-7 text-slate-700">{ui.sample}</p>
        <div className="mt-5 flex flex-wrap items-center gap-5">
          <Link className="rounded-lg bg-[#09647B] px-5 py-3 text-sm font-bold text-white" href="/contact">{ui.quoteAll}</Link>
          <a href={`mailto:${COMPANY.email}?subject=${encodeURIComponent("Export enquiry - " + LABELS.en.products[GUIDE_SLUGS.indexOf(slug)])}`} className={linkStyle}>{ui.email}</a>
        </div>
      </div>
      <nav aria-label={ui.also} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-300 pt-5 text-sm">
        <strong>{ui.also}</strong>
        {GUIDE_SLUGS.map((other, i) => other !== slug &&
          <Link key={other} href={guidePath(other, lang)} prefetch={false} className={linkStyle}>{ui.products[i]}</Link>)}
      </nav>
    </section>
  );
}
