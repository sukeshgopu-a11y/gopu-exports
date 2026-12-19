import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ImportComparison, { GuideLanguages } from "@/components/ImportComparison";
import { GUIDE_SLUGS, IMPORT_COMPARISONS, LABELS, LANGUAGES, TRANSLATIONS, guideAlternates, guidePath, isGuide, isTranslation } from "@/lib/importGuides";
import { getPublicProducts } from "@/lib/publicCatalogue";
import { publicMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string; lang: string }> };

export const revalidate = 60;

export function generateStaticParams() {
  return GUIDE_SLUGS.flatMap(slug => TRANSLATIONS.map(lang => ({ slug, lang })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, lang } = await params;
  if (!isGuide(slug) || !isTranslation(lang)) notFound();
  const { title, desc } = IMPORT_COMPARISONS[lang][slug];
  const meta = publicMetadata(title, desc, guidePath(slug, lang));
  return { ...meta, alternates: guideAlternates(slug, lang) };
}

export default async function TranslatedGuide({ params }: Props) {
  const { slug, lang } = await params;
  if (!isGuide(slug) || !isTranslation(lang)) notFound();
  const guide = IMPORT_COMPARISONS[lang][slug];
  const catalogue = await getPublicProducts();
  return (
    <main lang={LANGUAGES[lang].tag} dir={lang === "ar" ? "rtl" : "ltr"} className="bg-[#F5F7FA] text-[#0F172A]">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1180px] px-5 py-10 sm:px-8 sm:py-14">
          <p className="text-sm font-bold text-[#075C70]">{LABELS[lang].guide} · <bdi>GOPU Exports</bdi></p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold leading-tight lg:text-5xl"
            style={lang === "ar" ? { lineHeight: 1.5, letterSpacing: "normal" } : undefined}>{guide.title}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-700">{guide.desc}</p>
          <GuideLanguages slug={slug} lang={lang} />
        </div>
      </div>
      <div className="mx-auto max-w-[1180px] px-5 py-8 sm:px-8">
        <p className="text-sm text-slate-700">{LABELS[lang].otherLang}</p>
        <ImportComparison slug={slug} lang={lang} catalogue={catalogue} />
      </div>
    </main>
  );
}
