import { publicMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Network, PackageCheck, FileCheck2, Truck, SlidersHorizontal, MessageSquare } from "lucide-react";
import { COMPANY } from "@/lib/company";

export const metadata = publicMetadata(
  "About Our Indian Agricultural Export Company",
  "GOPU Exports is a Hyderabad-based Indian agricultural exporter supplying spices, rice and food products to international importers and distributors.",
  "/about",
);

const STRENGTHS = [
  {
    icon: ShieldCheck,
    title: "Quality-Focused Exports",
    desc: "Product checks and grading are coordinated around buyer specifications and export handling needs.",
  },
  {
    icon: Network,
    title: "Reliable Supplier Network",
    desc: "Supplier relationships are managed to support consistent export supply across agricultural categories.",
  },
  {
    icon: PackageCheck,
    title: "Product-Specific Packaging",
    desc: "Packaging options are planned around product handling, buyer requirements, and export documentation needs.",
  },
  {
    icon: FileCheck2,
    title: "Professional Documentation Support",
    desc: "Documentation support is aligned with product type, buyer destination, and standard export requirements.",
  },
  {
    icon: Truck,
    title: "Timely Shipment Coordination",
    desc: "Orders are coordinated with attention to readiness, logistics communication, and shipment milestones.",
  },
  {
    icon: SlidersHorizontal,
    title: "Buyer-Specific Export Supply",
    desc: "Our export range covers standard catalogue items as well as specific buyer requirements.",
  },
  {
    icon: MessageSquare,
    title: "Buyer-Centric Communication",
    desc: "Enquiries and order discussions are handled with practical updates and clear next steps.",
  },
];

export default function AboutPage() {
  return (
    <main className="bg-[#F5F7FA] text-[#0F172A]">

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[#071624]">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-bg.webp"
            alt="Cargo ship at an international container terminal"
            fill
            preload
            sizes="100vw"
            quality={68}
            className="object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#071624]/90 to-[#0E7490]/30" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1280px] px-6 py-12 sm:px-8 lg:py-16">
          <div className="flex items-center gap-4">
            <div className="h-[2px] w-12 bg-[#0E7490]" />
            <p className="text-[11px] font-black tracking-[0.26em] text-white/60">ABOUT GOPU EXPORTS</p>
          </div>
          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Indian Agricultural Exports{" "}<br />
            <span className="text-[#67C9D8]">Built Around Buyer Requirements</span>
          </h1>
          <p className="mt-6 max-w-xl text-[17px] leading-[1.8] text-slate-300">
            GOPU Exports is a Hyderabad-headquartered agricultural export company supporting
            buyer enquiries for spices, rice, fresh produce, and agricultural commodities,
            with buyer-specification export supply, documentation planning, and logistics coordination.
          </p>

        </div>
      </section>

      <section id="founder-message" className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-6 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="rounded-3xl bg-[#071624] p-8 text-white">
              <p className="text-[11px] font-black uppercase tracking-[0.24em] text-[#67C9D8]">CEO MESSAGE</p>
              <h2 className="mt-4 text-3xl font-black tracking-[-0.04em]">Indian products. Clear export commitments.</h2>
              <p className="mt-5 text-sm leading-7 text-slate-300">
                Our export approach is simple: understand the buyer requirement first, confirm what can be supplied responsibly, and communicate documentation and shipment assumptions clearly before the order moves forward.
              </p>
              <p className="mt-5 text-sm font-semibold text-white">{COMPANY.contactPerson}</p>
              <p className="text-sm font-semibold text-slate-300">{COMPANY.contactTitle}</p>
              <p className="mt-4 text-xs leading-6 text-slate-400">
                Buyer contact for verification and export enquiries.
              </p>
            </div>
            <div id="vision" className="rounded-3xl border border-[#D9E2EC] bg-[#F8FAFC] p-8">
              <p className="text-[11px] font-black uppercase tracking-[0.24em] text-[#0E7490]">OUR VISION</p>
              <h2 className="mt-4 text-3xl font-black tracking-[-0.04em] text-[#0F172A]">A process-driven Indian export partner.</h2>
              <p className="mt-5 text-sm leading-7 text-[#64748B]">
                GOPU Exports builds buyer confidence through practical documentation support, quality-focused export supply, and disciplined communication from enquiry to dispatch.
              </p>
              <Link href="/company-verification" className="mt-6 inline-flex rounded-xl bg-[#0E7490] px-5 py-3 text-sm font-bold text-white">
                VERIFY GOPU EXPORTS
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── OUR STORY ────────────────────────────────────────── */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-6 sm:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-[11px] font-black tracking-[0.24em] text-[#0E7490]">OUR STORY</p>
              <h2 className="mt-3 text-[38px] font-black leading-[1.05] tracking-[-0.04em] text-[#0F172A]">
                Clear specifications.<br />Practical export planning.
              </h2>
              <p className="mt-5 text-[15px] leading-[1.9] text-[#64748B]">
                GOPU Exports was established to help international buyers import Indian
                agricultural products with practical communication, clear specifications,
                and realistic export documentation support. The company focuses on
                structured enquiry handling rather than generic commodity promises.
              </p>
              <p className="mt-4 text-[15px] leading-[1.9] text-[#64748B]">
                Each buyer discussion starts with product type, grade, packing, quantity,
                destination, and document requirements. This helps the team confirm product
                availability, prepare relevant options, and coordinate the next commercial step.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/contact"
                  className="rounded-lg bg-[#0E7490] px-7 py-3.5 text-[13px] font-bold tracking-wide text-white transition hover:bg-[#0A5A70]"
                >
                  REQUEST EXPORT QUOTE →
                </Link>
                <Link
                  href="/products"
                  className="rounded-lg border border-[#D9E2EC] px-7 py-3.5 text-[13px] font-bold text-[#374151] transition hover:border-[#0E7490] hover:text-[#0E7490]"
                >
                  VIEW PRODUCTS →
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded-2xl">
                <Image
                  src="/images/hero-bg.webp"
                  alt="Cargo ship at an international container terminal"
                  width={700}
                  height={500}
                  className="h-[420px] w-full object-cover"
                />
              </div>
              {/* floating badge */}
              <div className="absolute bottom-4 left-4 rounded-2xl border border-[#D9E2EC] bg-white p-5 shadow-xl">
                <p className="text-[22px] font-black leading-none tracking-[-0.03em] text-[#0E7490]">EXPORT</p>
                <p className="mt-1 text-[13px] font-semibold text-[#374151]">Shipment Coordination</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── EXPORT CAPABILITIES ──────────────────────────────── */}
      <section id="operations" className="bg-[#071624] py-12 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-6 sm:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-[11px] font-black tracking-[0.24em] text-[#67C9D8]">EXPORT CAPABILITIES</p>
              <h2 className="mt-3 text-[38px] font-black leading-[1.05] tracking-[-0.04em] text-white">
                End-to-End Export<br />Management
              </h2>
              <p className="mt-5 text-[15px] leading-[1.9] text-slate-400">
                GOPU Exports supplies international buyers through Indian partner manufacturing and white-label arrangements in this first phase. Our Hyderabad team manages buyer specifications, packing, documentation and shipment coordination.
              </p>
              <ul className="mt-7 space-y-3">
                {[
                  "Buyer-requested grading and testing scope review",
                  "Partner processing requirements agreed for each order",
                  "Packaging guidance based on buyer requirements",
                  "Export documentation planning and support",
                  "Shipment coordination with logistics partners",
                  "Buyer communication from enquiry to dispatch",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[14px] text-slate-300">
                    <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[#0E7490]/30 text-[10px] text-[#67C9D8]">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { label: "Quality Inspection", icon: ShieldCheck, desc: "Inspection scope and provider availability confirmed during quotation." },
                { label: "Documentation", icon: FileCheck2, desc: "Product and shipment documents reviewed by destination and agreed scope." },
                { label: "Logistics", icon: Truck, desc: "Shipment planning and coordination with logistics partners." },
                { label: "Buyer Support", icon: MessageSquare, desc: "Dedicated updates and responsive export communication." },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-5"
                >
                  <div className="text-[#67C9D8]"><item.icon size={26} aria-hidden="true" /></div>
                  <h3 className="mt-3 text-[15px] font-bold text-white">{item.label}</h3>
                  <p className="mt-2 text-[12px] leading-[1.7] text-slate-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── OPERATIONAL STRENGTHS (replaces fake timeline) ───── */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-6 sm:px-8">
          <div className="mb-12 text-center">
            <p className="text-[11px] font-black tracking-[0.24em] text-[#0E7490]">HOW WE OPERATE</p>
            <h2 className="mt-3 text-[38px] font-black tracking-[-0.04em] text-[#0F172A]">
              Our Operational Strengths
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-[1.8] text-[#64748B]">
              Every export from GOPU is backed by a systematic approach to quality,
              supplier management, and buyer communication.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {STRENGTHS.map((s) => (
              <div
                key={s.title}
                className="rounded-2xl border border-[#D9E2EC] bg-white p-7 transition hover:border-[#0E7490]/40 hover:shadow-md"
              >
                <span className="inline-flex rounded-xl bg-[#E6F4F7] p-3 text-[#0E7490]"><s.icon size={24} aria-hidden="true" /></span>
                <h3 className="mt-4 text-[15px] font-bold text-[#0F172A]">{s.title}</h3>
                <p className="mt-2 text-[13px] leading-[1.8] text-[#64748B]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="pb-16">
        <div className="mx-auto max-w-[1280px] px-6 sm:px-8">
          <div className="rounded-2xl bg-[#0E7490] p-6 sm:p-10 text-center">
            <h2 className="text-[36px] font-black tracking-[-0.04em] text-white">
              Partner with GOPU Exports
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[16px] leading-[1.8] text-white/80">
              Ready to import Indian agricultural commodities? Send product, packing,
              destination, and document requirements for review.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/contact"
                className="rounded-lg bg-white px-8 py-4 text-[13px] font-bold tracking-wide text-[#0E7490] transition hover:bg-[#F0F9FA]"
              >
                SEND AN ENQUIRY →
              </Link>
              <Link
                href="/products"
                className="rounded-lg border border-white/30 px-8 py-4 text-[13px] font-bold tracking-wide text-white transition hover:bg-white/10"
              >
                VIEW PRODUCTS →
              </Link>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}

