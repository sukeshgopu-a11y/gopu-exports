"use client";

import { createContext, useContext, useCallback, useState } from "react";
import { InternationalPhoneInput, type InternationalPhoneValue } from "@/components/InternationalPhoneInput";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import { COMPANY } from "@/lib/company";
import type { ProductOptionGroup } from "@/lib/productCategoryOrder";

const INCOTERMS = ["EXW", "FOB", "CFR", "CIF", "Other / Discuss"];
const OTHER = "Others";

const EMPTY_FORM = {
  name: "",
  company: "",
  email: "",
  phone: "",
  phoneCountryName: "",
  phoneCountryCode: "",
  phoneDialCode: "",
  localPhone: "",
  whatsappNumber: "",
  country: "",
  countryOther: "",
  port: "",
  product: "",
  productOther: "",
  quantity: "",
  specification: "",
  packing: "",
  frequency: "",
  frequencyOther: "",
  notes: "",
};

const FieldLabel = createContext("");

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <FieldLabel.Provider value={label}><div>
      <div className="text-[12px] font-semibold text-[#475569] mb-2">{label}</div>
      {children}
    </div></FieldLabel.Provider>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs font-semibold text-red-600">{message}</p>;
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { className = "", ...inputProps } = props;
  const label = useContext(FieldLabel);
  return (
    <input
      aria-label={label}
      {...inputProps}
      className={`w-full rounded-xl border border-[#D9E2EC] bg-[#F8FAFC] px-4 py-2.5 text-sm outline-none transition focus:border-[#0E7490] focus:ring-2 focus:ring-[#0E7490]/10 ${className}`}
    />
  );
}

function Select({ children, value, onChange }: { children: React.ReactNode; value?: string; onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void }) {
  const label = useContext(FieldLabel);
  return (
    <select aria-label={label}
      value={value}
      onChange={onChange}
      className="w-full rounded-xl border border-[#D9E2EC] bg-[#F8FAFC] px-4 py-2.5 text-sm outline-none focus:border-[#0E7490] focus:ring-2 focus:ring-[#0E7490]/10 transition"
    >
      {children}
    </select>
  );
}

function FormSection({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#D9E2EC] bg-white p-4 shadow-sm">
      <div className="mb-4 flex flex-col gap-1 border-b border-[#EEF2F7] pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-[15px] font-black tracking-[-0.02em] text-[#0F172A]">{title}</h3>
          <p className="mt-1 text-xs leading-5 text-[#64748B]">{note}</p>
        </div>
        <span className="w-fit rounded-full bg-[#E6F4F7] px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-[#0E7490]">
          Required
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{children}</div>
    </div>
  );
}

function OfficeCard({
  flag,
  title,
  badge,
  badgeColor,
  lines,
  map,
  linkLabel = "📍 View on Google Maps",
}: {
  flag: string;
  title: string;
  badge?: string;
  badgeColor?: string;
  lines: React.ReactNode[];
  map: string;
  linkLabel?: string;
}) {
  return (
    <div className="bg-white rounded-[20px] border border-[#D9E2EC] shadow-sm overflow-hidden transition hover:-translate-y-1 duration-300">
      <div className="relative overflow-hidden bg-[#081b2e] px-5 py-5">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right,white 1px,transparent 1px),linear-gradient(to bottom,white 1px,transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div>
            {badge ? (
              <div className={`inline-flex px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.1em] ${badgeColor ?? ""}`}>
                {badge}
              </div>
            ) : null}
            <div className={`${badge ? "mt-3" : ""} text-white text-[18px] leading-none font-black tracking-[-0.5px]`}>
              {title}
            </div>
          </div>
          <div className="text-3xl">{flag}</div>
        </div>
      </div>
      <div className="p-5">
        <div className="space-y-1.5 text-[13px] leading-6 text-[#64748B]">
          {lines.map((line, i) => <div key={i}>{line}</div>)}
        </div>
        <a
          href={map}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#F5F7FA] hover:bg-[#E6F4F7] transition px-4 py-2.5 text-[13px] font-semibold text-[#0F172A]"
        >
          {linkLabel}
        </a>
      </div>
    </div>
  );
}

function findCatalogueProduct(groups: ProductOptionGroup[], requested: string) {
  const wanted = requested.trim().toLowerCase();
  if (!wanted) return "";
  for (const group of groups) {
    const match = group.products.find(product => product.toLowerCase() === wanted);
    if (match) return match;
  }
  return "";
}

export default function ContactPageClient({ initialProduct = "", catalogue = false, productGroups = [] }: { initialProduct?: string; catalogue?: boolean; productGroups?: ProductOptionGroup[] }) {
  const [selectedInco, setSelectedInco] = useState("FOB");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

  const [form, setForm] = useState(() => {
    // A product link (e.g. /contact?product=Turmeric%20Powder) selects that product when it is in the catalogue.
    const matchedProduct = findCatalogueProduct(productGroups, initialProduct);
    return { ...EMPTY_FORM, product: matchedProduct || (initialProduct ? OTHER : ""), productOther: matchedProduct ? "" : initialProduct, notes: initialProduct && catalogue ? `Please share the product catalogue and quote details for ${initialProduct}.` : "" };
  });

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value = e.target.value;
      setForm((f) => ({ ...f, [key]: value }));
      setFieldErrors((current) => {
        if (!current[key]) return current;
        const next = { ...current };
        delete next[key];
        return next;
      });
    };

  const setPhone = useCallback((phone: InternationalPhoneValue) => {
    setForm((current) => ({
      ...current,
      phone: phone.full_phone_e164,
      phoneCountryName: phone.country_name,
      phoneCountryCode: phone.country_code,
      phoneDialCode: phone.dial_code,
      localPhone: phone.local_phone,
      whatsappNumber: phone.whatsapp_number_e164,
    }));
    setFieldErrors((current) => {
      if (!current.phone) return current;
      if (!phone.is_valid) return current;
      const next = { ...current };
      delete next.phone;
      return next;
    });
  }, []);

  const setTurnstile = useCallback((token: string) => {
    setTurnstileToken(token);
    setFieldErrors((current) => {
      if (!current.turnstile) return current;
      const next = { ...current };
      delete next.turnstile;
      return next;
    });
  }, []);

  const handleSubmit = async (e: { preventDefault(): void }) => {
    e.preventDefault();
    setError("");
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = "Full name is required.";
    if (!form.company.trim()) nextErrors.company = "Company / organisation name is required.";
    if (!form.email.trim()) nextErrors.email = "Email address is required.";
    if (!form.localPhone.trim()) nextErrors.phone = "Phone / WhatsApp number is required for enquiry follow-up.";
    if (form.localPhone.trim() && !form.phone.trim()) nextErrors.phone = "Please enter a valid phone number for the selected country.";
    if (!form.country.trim()) nextErrors.country = "Destination country is required.";
    if (form.country === OTHER && !form.countryOther.trim()) nextErrors.countryOther = "Please enter the destination country.";
    if (!form.product.trim()) nextErrors.product = "Product requirement is required.";
    if (form.product === OTHER && !form.productOther.trim()) nextErrors.productOther = "Please enter your product requirement.";
    if (!form.quantity.trim()) nextErrors.quantity = "Quantity is required.";
    if (form.frequency === OTHER && !form.frequencyOther.trim()) nextErrors.frequencyOther = "Please enter the shipment frequency.";
    if (turnstileSiteKey && !turnstileToken) nextErrors.turnstile = "Please complete the security verification.";

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setError("Please fix the highlighted fields before sending your enquiry.");
      return;
    }

    setLoading(true);
    try {
      const country = form.country === OTHER ? form.countryOther : form.country;
      const product = form.product === OTHER ? form.productOther : form.product;
      const frequency = form.frequency === OTHER ? form.frequencyOther : form.frequency;
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          source_url: window.location.href,
          country,
          country_name: form.phoneCountryName,
          country_code: form.phoneCountryCode,
          dial_code: form.phoneDialCode,
          local_phone: form.localPhone,
          full_phone_e164: form.phone,
          whatsapp_number_e164: form.whatsappNumber,
          product,
          product_name: product,
          frequency,
          incoterm: selectedInco,
          message: [
            product ? `Product: ${product}` : "",
            form.quantity ? `Quantity: ${form.quantity}` : "",
            form.port ? `Destination port / city: ${form.port}` : "",
            form.specification ? `Grade / specification: ${form.specification}` : "",
            form.packing ? `Required packing: ${form.packing}` : "",
            form.notes,
            frequency ? `Frequency: ${frequency}` : "",
            selectedInco ? `Incoterm: ${selectedInco}` : "",
          ]
            .filter(Boolean)
            .join("\n\n"),
          cf_turnstile_token: turnstileToken,
        }),
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setReference(typeof data.reference === "string" ? data.reference : "");
        window.dispatchEvent(new CustomEvent("gopu:analytics", {
          detail: {
            eventType: "inquiry_submit",
            metadata: {
              product: form.product === OTHER ? form.productOther : form.product,
              country: form.country === OTHER ? form.countryOther : form.country,
            },
          },
        }));
        setSubmitted(true);
        setTurnstileToken("");
        setTurnstileResetKey((key) => key + 1);
      } else {
        const d = await res.json();
        setError(d.error ?? "Something went wrong. Please try again.");
        setTurnstileToken("");
        setTurnstileResetKey((key) => key + 1);
      }
    } catch {
      setError("Network error. Please try again.");
      setTurnstileToken("");
      setTurnstileResetKey((key) => key + 1);
    } finally {
      setLoading(false);
    }
  };

  const reviewProduct = form.product === OTHER ? form.productOther : form.product;
  const reviewCountry = form.country === OTHER ? form.countryOther : form.country;
  const reviewFrequency = form.frequency === OTHER ? form.frequencyOther : form.frequency;

  return (
    <main className="bg-[#F5F7FA] min-h-screen text-[#0F172A]">

      <section className="bg-[#081b2e] text-white">
        <div className="mx-auto max-w-[1400px] px-6 py-10 sm:px-8">
          <p className="text-sm font-bold uppercase tracking-widest text-[#9EE7EF]">International buyer enquiries</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">Request an Export Quote</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-200">Buying Indian spices, rice or agricultural products? Send your company details, product, quantity and destination. Our export team will confirm availability and quotation requirements.</p>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">We supply our export products to business buyers. We do not provide local pickup, courier or transport services for other people’s goods.</p>
        </div>
      </section>

      {/* MAIN */}
      <section className="max-w-[1400px] mx-auto px-8 py-10">
        <div className="grid xl:grid-cols-[1.2fr_0.8fr] gap-6 items-start">

          {/* FORM */}
          <div className="bg-white rounded-[20px] border border-[#D9E2EC] shadow-sm overflow-hidden">
            {/* HEADER */}
            <div className="relative overflow-hidden bg-[#081b2e] px-8 py-6">
              <div
                className="absolute inset-0 opacity-[0.04]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right,white 1px,transparent 1px),linear-gradient(to bottom,white 1px,transparent 1px)",
                  backgroundSize: "56px 56px",
                }}
              />
              <div className="relative z-10">
                <div className="text-[10px] uppercase tracking-[0.18em] font-black text-[#67C9D8]">
                  Export Enquiry
                </div>
                <h2 className="mt-3 text-white text-[26px] font-black tracking-[-0.03em]">
                  Submit Your Requirement
                </h2>
                <p className="mt-2 text-white/60 text-[13px] leading-6">
                  Share the key buyer details needed for a practical export response.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {["Company", "Phone", "Destination", "Product", "Quantity"].map((item) => (
                    <span key={item} className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white/75">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* FORM BODY */}
            {submitted ? (
              <div className="p-10 text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-[#E6F4F7] flex items-center justify-center text-2xl mb-4">
                  ✓
                </div>
                <h3 className="text-[22px] font-black text-[#0F172A]">
                  RFQ Received
                </h3>
                {reference && (
                  <p className="mt-2 text-sm font-black tracking-[0.12em] text-[#0E7490]">{reference}</p>
                )}
                <p className="mt-3 text-[#64748B] text-sm leading-7">
                  Thank you, {form.name}. Our team will review your requirement and respond with practical next steps.
                </p>
                <button
                  onClick={() => { setSubmitted(false); setReference(""); setForm(EMPTY_FORM); setTurnstileToken(""); setTurnstileResetKey((key) => key + 1); }}
                  className="mt-6 px-6 py-3 rounded-xl bg-[#0E7490] text-white text-sm font-bold hover:bg-[#0A5A70] transition"
                >
                  Submit Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 bg-[#F8FAFC] p-5 sm:p-6">
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
                  Fields marked * are required. Port, packing and shipment frequency can be discussed later. Prefer to contact us directly? <a href={`mailto:${COMPANY.email}?subject=Export%20quotation%20request`} className="font-bold underline">Email our export team</a> or <a href={COMPANY.whatsapp} target="_blank" rel="noreferrer" className="font-bold underline">message us on WhatsApp</a>.
                </div>

                <FormSection title="Step 1 - Buyer" note="Who should our export team contact?">
                  <Field label="Full name *">
                    <Input required placeholder="Your name" value={form.name} onChange={set("name")} />
                    <FieldError message={fieldErrors.name} />
                  </Field>
                  <Field label="Company / Organisation *">
                    <Input required placeholder="Importer / Distributor name" value={form.company} onChange={set("company")} />
                    <FieldError message={fieldErrors.company} />
                  </Field>
                  <Field label="Email address *">
                    <Input required type="email" placeholder="you@company.com" value={form.email} onChange={set("email")} />
                    <FieldError message={fieldErrors.email} />
                  </Field>
                  <Field label="WhatsApp / Phone *">
                    <InternationalPhoneInput
                      value={{
                        country_name: form.phoneCountryName,
                        country_code: form.phoneCountryCode as InternationalPhoneValue["country_code"],
                        dial_code: form.phoneDialCode,
                        local_phone: form.localPhone,
                        full_phone_e164: form.phone,
                        whatsapp_number_e164: form.whatsappNumber,
                        is_valid: Boolean(form.phone),
                      }}
                      onChange={setPhone}
                      error={fieldErrors.phone}
                    />
                    <FieldError message={fieldErrors.phone} />
                  </Field>
                </FormSection>

                <FormSection title="Step 2 - Destination" note="Where is the cargo going and how often will you buy?">
                  <Field label="Destination country *">
                    <Select value={form.country} onChange={set("country") as (e: React.ChangeEvent<HTMLSelectElement>) => void}>
                      <option value="">Select country</option>
                      {["Australia","United Arab Emirates","Saudi Arabia","Germany","United Kingdom","USA","Canada","Singapore","Netherlands","South Africa"].map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                      <option value={OTHER}>{OTHER}</option>
                    </Select>
                    {form.country === OTHER && (
                      <Input
                        required
                        className="mt-2"
                        placeholder="Enter destination country"
                        value={form.countryOther}
                        onChange={set("countryOther")}
                      />
                    )}
                    <FieldError message={fieldErrors.country} />
                    <FieldError message={fieldErrors.countryOther} />
                  </Field>
                  <Field label="Destination port / city (optional)">
                    <Input placeholder="e.g. Sydney, Dubai, Rotterdam" value={form.port} onChange={set("port")} />
                    <FieldError message={fieldErrors.port} />
                  </Field>
                  <Field label="Shipment frequency (optional)">
                    <Select value={form.frequency} onChange={set("frequency") as (e: React.ChangeEvent<HTMLSelectElement>) => void}>
                      <option value="">Not decided yet</option>
                      {["One-time trial order","Monthly","Quarterly","Bi-annual","Annual Contract"].map((f) => (
                        <option key={f}>{f}</option>
                      ))}
                      <option value={OTHER}>{OTHER}</option>
                    </Select>
                    {form.frequency === OTHER && (
                      <Input
                        required
                        className="mt-2"
                        placeholder="Enter shipment frequency"
                        value={form.frequencyOther}
                        onChange={set("frequencyOther")}
                      />
                    )}
                    <FieldError message={fieldErrors.frequency} />
                    <FieldError message={fieldErrors.frequencyOther} />
                  </Field>
                  <div>
                    <div className="text-[12px] font-semibold text-[#475569] mb-2">
                      Preferred incoterms
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {INCOTERMS.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setSelectedInco(term)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition border ${
                            selectedInco === term
                              ? "bg-[#E6F4F7] border-[#0E7490] text-[#0A5A70]"
                              : "bg-white border-[#D9E2EC] text-[#475569]"
                          }`}
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                </FormSection>

                <FormSection title="Step 3 - Requirement" note="Tell us what you want to import from India.">
                  <Field label="Product required *">
                    <Select value={form.product} onChange={set("product") as (e: React.ChangeEvent<HTMLSelectElement>) => void}>
                      <option value="">Select product</option>
                      {productGroups.map((group) => (
                        <optgroup key={group.category} label={group.category}>
                          {group.products.map((product) => (
                            <option key={product} value={product}>{product}</option>
                          ))}
                        </optgroup>
                      ))}
                      <option value={OTHER}>Other product (type below)</option>
                    </Select>
                    {form.product === OTHER && (
                      <Input
                        required
                        className="mt-2"
                        placeholder="Enter product requirement"
                        value={form.productOther}
                        onChange={set("productOther")}
                      />
                    )}
                    <FieldError message={fieldErrors.product} />
                    <FieldError message={fieldErrors.productOther} />
                  </Field>
                  <Field label="Grade / specification (optional)"><Input placeholder="Variety, grade or required parameters" value={form.specification} onChange={set("specification")} /></Field>
                  <Field label="Required packing (optional)"><Input placeholder="Bag size, bulk or retail format" value={form.packing} onChange={set("packing")} /></Field>
                  <Field label="Quantity required *">
                    <Input required placeholder="e.g. 5 MT, 1 FCL, 500 kg" value={form.quantity} onChange={set("quantity")} />
                    <FieldError message={fieldErrors.quantity} />
                  </Field>
                  <div className="md:col-span-2">
                    <div className="text-[12px] font-semibold text-[#475569] mb-2">
                      Quality notes / specific requirements
                    </div>
                    <textarea aria-label="Quality notes / specific requirements"
                      placeholder="e.g. moisture %, colour grade, phytosanitary requirements…"
                      rows={4}
                      value={form.notes}
                      onChange={set("notes")}
                      className="w-full rounded-xl border border-[#D9E2EC] bg-[#F8FAFC] px-4 py-3 text-sm outline-none resize-y focus:border-[#0E7490] focus:ring-2 focus:ring-[#0E7490]/10 transition"
                    />
                  </div>
                </FormSection>

                <FormSection title="Step 4 - Review" note="Confirm the enquiry summary before submission.">
                  {[
                    ["Product", reviewProduct || "Not selected"],
                    ["Quantity", form.quantity || "Not entered"],
                    ["Grade / specification", form.specification || "To discuss"],
                    ["Packing", form.packing || "To discuss"],
                    ["Destination", reviewCountry || "Not selected"],
                    ["Port / city", form.port || "Not entered"],
                    ["Incoterm", selectedInco],
                    ["Frequency", reviewFrequency || "Not selected"],
                    ["Buyer", form.name || "Not entered"],
                    ["Company", form.company || "Not entered"],
                    ["Phone", form.phone || "Select country code and enter local number"],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
                      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#0E7490]">{label}</p>
                      <p className="mt-1 text-sm font-semibold leading-6 text-[#0F172A]">{value}</p>
                    </div>
                  ))}
                </FormSection>

                {error && (
                  <div role="alert" className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                    {error}
                    <div className="mt-2 font-semibold">
                      If you cannot submit, <a href={`mailto:${COMPANY.email}?subject=Export%20quotation%20request`} className="underline">email us</a> or <a href={COMPANY.whatsapp} target="_blank" rel="noreferrer" className="underline">use WhatsApp</a>.
                    </div>
                  </div>
                )}

                {turnstileSiteKey && (
                  <div>
                    <TurnstileWidget
                      key={turnstileResetKey}
                      siteKey={turnstileSiteKey}
                      onToken={setTurnstile}
                      onExpire={() => setTurnstile("")}
                    />
                    <FieldError message={fieldErrors.turnstile} />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-5 rounded-xl bg-[#0E7490] hover:bg-[#0A5A70] disabled:opacity-60 transition text-white py-3 text-[14px] font-bold"
                >
                  {loading ? "Sending…" : "REQUEST EXPORT QUOTE →"}
                </button>
              </form>
            )}
          </div>

          {submitted && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061827]/70 px-4 backdrop-blur-sm">
              <div className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-2xl">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E6F4F7] text-2xl text-[#0E7490]">
                  ✓
                </div>
                <h3 className="mt-4 text-2xl font-black tracking-[-0.03em] text-[#0F172A]">RFQ Received</h3>
                {reference && (
                  <p className="mt-2 text-sm font-black tracking-[0.12em] text-[#0E7490]">{reference}</p>
                )}
                <p className="mt-3 text-sm leading-7 text-[#64748B]">
                  Thank you, {form.name}. Your enquiry has been saved and our team will review it.
                </p>
                <div className="mt-4 rounded-2xl bg-[#FFF7ED] px-4 py-3 text-sm text-[#9A3412]">
                  Urgent export enquiry? Call <a href={COMPANY.phoneHref} className="font-black underline">{COMPANY.phone}</a>.
                </div>
                <button
                  onClick={() => { setSubmitted(false); setReference(""); setForm(EMPTY_FORM); setFieldErrors({}); setTurnstileToken(""); setTurnstileResetKey((key) => key + 1); }}
                  className="mt-6 w-full rounded-xl bg-[#0E7490] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0A5A70]"
                >
                  Submit Another Enquiry
                </button>
              </div>
            </div>
          )}

          {/* OFFICES */}
          <div className="space-y-4">
            <OfficeCard
              map="https://maps.google.com/?q=Surya+Arcade+Kushaiguda+Road+ECIL+Hyderabad+500062"
              flag="IN"
              title="Head Office 🇮🇳"
              badge={COMPANY.hq.label}
              badgeColor="bg-[#E6F4F7] text-[#0A5A70]"
              lines={[COMPANY.hq.address, COMPANY.landmark, COMPANY.email, COMPANY.phone]}
            />
            <OfficeCard
              map="https://maps.app.goo.gl/hakZVt1CE2Rg42Bm9?g_st=ic"
              flag="IN"
              title="Partner Operations"
              lines={["Visits by prior arrangement; confirm the operating location with our team.", COMPANY.factory.address]}
            />
            <OfficeCard
              map="https://maps.google.com/?q=Surya+Arcade+Kushaiguda+Road+ECIL+Hyderabad+500062"
              flag="IN"
              title="Verification Desk"
              badge="Buyer Support"
              badgeColor="bg-[#EFF6FF] text-[#1D4ED8]"
              lines={[
                <><strong className="text-[#0F172A]">{COMPANY.contactPerson}</strong> — <strong className="text-[#0F172A]">{COMPANY.contactTitle}</strong></>,
                `For buyer verification and export enquiries, contact ${COMPANY.contactPerson}.`,
                "Request available verification documents",
                "Use official email for verification requests",
              ]}
            />
            <OfficeCard
              map={COMPANY.australia.sourceUrl}
              linkLabel="Verify ABN record"
              flag="AU"
              title="Australia Business Presence"
              badge="ABN Lookup"
              badgeColor="bg-[#F0FDF4] text-[#166534]"
              lines={[
                `${COMPANY.australia.entityName} — ABN ${COMPANY.australia.abn}`,
                `${COMPANY.australia.status}; ${COMPANY.australia.entityType}`,
                `Main business location: ${COMPANY.australia.location}`,
                COMPANY.australia.note,
              ]}
            />
          </div>
        </div>
      </section>

    </main>
  );
}

