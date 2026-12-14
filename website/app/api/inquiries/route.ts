import { requireAdminClient, unauthorized } from "@/lib/adminAuth";
import { createPublicClient } from "@/src/lib/supabase/public";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { inquiryToApi, type InquiryRow } from "@/src/lib/supabase/data";
import { getLeadEmailConfigurationError, sendLeadEmails } from "@/lib/leadEmail";
import { updateLeadEmailStatus } from "@/lib/leadStatus";
import { buildSourceUrl, buildTimestamp, normalizeLeadPhone, prepareLeadRequest, rejectSpam, stringField, validateEmail } from "@/lib/leadValidation";
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { syncEnquiryToCrm } from "@/lib/crmEnquiry";
import { captureLead } from "@/lib/leadCapture";

export const dynamic = "force-dynamic";

function getLeadWriteClient() {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) return createAdminClient();
  return createPublicClient();
}

export async function GET(req: NextRequest) {
  const supabase = await requireAdminClient();
  if (!supabase) return unauthorized();
  const { searchParams } = new URL(req.url);
  const limit = Math.min(Number(searchParams.get("limit") ?? 100), 250);
  const offset = Math.max(Number(searchParams.get("offset") ?? 0), 0);
  const { data, error } = await supabase
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1)
    .returns<InquiryRow[]>();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const response = NextResponse.json((data ?? []).map(inquiryToApi));
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function POST(req: NextRequest) {
  const prepared = await prepareLeadRequest(req);
  if (!prepared.ok) {
    return NextResponse.json({ error: prepared.error }, { status: prepared.status });
  }
  const body = prepared.body;

  if (rejectSpam(body)) {
    return NextResponse.json({ success: true }, { status: 201 });
  }

  const name = stringField(body, "name", "fullName", "full_name");
  const company = stringField(body, "company", "companyName", "company_name");
  const email = stringField(body, "email");
  const phoneDetails = normalizeLeadPhone(body);
  const phone = phoneDetails?.full_phone_e164 ?? "";
  const country = stringField(body, "country", "destination", "destination_country");
  const productName = stringField(body, "product_name", "product", "productInterested");
  const quantity = stringField(body, "quantity");
  const incoterm = stringField(body, "incoterm");
  const sourceUrl = buildSourceUrl(req, body);
  const timestamp = buildTimestamp();
  const buyerMessage = stringField(body, "message", "notes");
  const leadId = randomUUID();
  const reference = `GE-RFQ-${leadId.replace(/-/g, "").slice(0, 6).toUpperCase()}`;
  const deliveryToken = randomUUID();

  const required: Record<string, string> = {
    name: "Full name is required",
    company: "Company / organisation name is required",
    email: "Email address is required",
    phone: "Phone / WhatsApp number is required",
    country: "Destination country is required",
    product_name: "Product requirement is required",
    quantity: "Quantity is required",
  };

  for (const [field, message] of Object.entries(required)) {
    const value =
      field === "product_name" ? productName :
      field === "name" ? name :
      field === "company" ? company :
      field === "email" ? email :
      field === "phone" ? phone :
      field === "country" ? country :
      field === "quantity" ? quantity :
      stringField(body, field);
    if (!String(value ?? "").trim()) {
      return NextResponse.json({ error: message }, { status: 400 });
    }
  }

  if (!validateEmail(email)) {
    return NextResponse.json({ error: "Valid email address is required" }, { status: 400 });
  }

  if (!phoneDetails) {
    return NextResponse.json(
      { error: "Please enter a valid phone number for the selected country." },
      { status: 400 }
    );
  }

  const storedMessage = [
    `Reference: ${reference}`,
    buyerMessage,
    sourceUrl ? `Source URL: ${sourceUrl}` : "",
    `Timestamp: ${timestamp}`,
  ].filter(Boolean).join("\n\n");

  const baseInsert = {
    id: leadId,
    name,
    company,
    email,
    phone,
    country,
    product_name: productName,
    quantity,
    incoterm,
    message: storedMessage,
    product_id: body.product_id ?? null,
    status: "new",
    delivery_token: deliveryToken,
  };

  const initialEmailError = getLeadEmailConfigurationError();
  const emailStatusDefaults = {
    admin_email_sent: false,
    admin_email_error: initialEmailError,
    customer_auto_reply_sent: false,
    customer_auto_reply_error: initialEmailError,
  };

  const capture = await captureLead(
    async () => {
      const supabase = getLeadWriteClient();
      const { error } = await supabase
        .from("inquiries")
        .insert({
          ...baseInsert,
          ...emailStatusDefaults,
          country_name: phoneDetails.country_name,
          country_code: phoneDetails.country_code,
          dial_code: phoneDetails.dial_code,
          local_phone: phoneDetails.local_phone,
          full_phone_e164: phoneDetails.full_phone_e164,
          whatsapp_number_e164: phoneDetails.whatsapp_number_e164,
        });
    
      if (error && /country_name|country_code|dial_code|local_phone|full_phone_e164|whatsapp_number_e164|admin_email_sent|customer_auto_reply_sent|delivery_token|schema cache/i.test(error.message)) {
        const fallbackWithToken = await supabase.from("inquiries").insert(baseInsert);
        if (fallbackWithToken.error) {
          if (!/delivery_token|schema cache/i.test(fallbackWithToken.error.message)) throw new Error("Website lead storage failed");
          const fallbackInsert: Record<string, unknown> = { ...baseInsert };
          delete fallbackInsert.delivery_token;
          const fallback = await supabase.from("inquiries").insert(fallbackInsert);
          if (fallback.error) throw new Error("Website lead storage failed");
        }
      } else if (error) {
        throw new Error("Website lead storage failed");
      }
    },
    () => syncEnquiryToCrm({
      kind: "inquiry", reference, name, company, email, phone, country, product: productName, quantity, incoterm,
      frequency: stringField(body, "frequency"), message: buyerMessage, sourceUrl, submittedAt: timestamp,
    }),
    (target) => console.error("Lead capture destination unconfirmed", { reference, kind: "inquiry", target }),
  );

  if (!capture.websiteSaved && !capture.crm) {
    return NextResponse.json({ error: "We could not confirm receipt. Please contact our export team directly by email or WhatsApp." }, { status: 503 });
  }

  console.log("Lead receipt confirmed", { leadId, kind: "inquiry", websiteSaved: capture.websiteSaved, crmSaved: Boolean(capture.crm) });

  try {
    const delivery = await sendLeadEmails({
      id: leadId,
      kind: "inquiry",
      name,
      company,
      email,
      phone,
      phoneDetails,
      country,
      product: productName,
      quantity,
      message: capture.crm ? buyerMessage : `${buyerMessage}\n\nCRM acknowledgement unconfirmed. Check the website reference before creating a CRM record.`,
      reference,
      sourceUrl,
      timestamp,
    });
    if (capture.websiteSaved) await updateLeadEmailStatus("inquiries", leadId, delivery, deliveryToken);
  } catch {
    // A notification failure must not turn a confirmed durable receipt into a failed submission.
    console.error("Lead notification status unconfirmed", { reference, kind: "inquiry" });
  }

  return NextResponse.json({ success: true, reference, ...(capture.crm ? { crmReference: capture.crm.ref } : {}) }, { status: 201 });
}
