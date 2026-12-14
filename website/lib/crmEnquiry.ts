import { getVercelOidcToken } from '@vercel/oidc';
import { retryCrmAcknowledgement } from './leadCapture';

export type CrmEnquiry = {
  kind: 'inquiry' | 'quote';
  reference: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  product: string;
  quantity: string;
  incoterm?: string;
  frequency?: string;
  message?: string;
  sourceUrl?: string;
  submittedAt: string;
};

type CrmEnquiryResult = { ref: string; created: boolean; alerts: string[] };

/** Server-to-server only. Accepted forms are filed in CRM before local delivery side effects. */
export async function syncEnquiryToCrm(payload: CrmEnquiry): Promise<CrmEnquiryResult> {
  const url = process.env.CRM_ENQUIRY_URL?.trim();
  const secret = process.env.WEBSITE_ENQUIRY_SECRET?.trim();
  if (!url || !secret) throw new Error('CRM enquiry connection is not configured');
  const headers: Record<string, string> = { 'content-type': 'application/json', 'x-website-secret': secret };
  if (process.env.VERCEL_ENV === 'preview' || process.env.VERCEL_ENV === 'production') {
    const endpoint = new URL(url);
    if (endpoint.protocol !== 'https:' || !endpoint.hostname.endsWith('.vercel.app') || endpoint.username || endpoint.password) throw new Error('Invalid CRM preview destination');
    const token = await getVercelOidcToken();
    if (!token) throw new Error('CRM preview authentication unavailable');
    headers['x-vercel-trusted-oidc-idp-token'] = token;
  }

  const response = await retryCrmAcknowledgement(timeoutMs => fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    cache: 'no-store',
    signal: AbortSignal.timeout(timeoutMs),
  }));
  const result = await response.json().catch(() => null) as CrmEnquiryResult | null;
  if (!response.ok || !result || typeof result.ref !== 'string' || typeof result.created !== 'boolean' || !Array.isArray(result.alerts)) {
    throw new Error(`CRM enquiry sync failed (${response.status})`);
  }
  return result;
}
