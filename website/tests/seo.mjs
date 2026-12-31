import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { NextRequest, NextResponse } from 'next/server.js';
function load(file) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(code, { exports });
  return exports;
}
const { matchesProductSearch: match } = load('lib/productSearch.ts');
assert.equal(match(['Turmeric', 'Curcumin content'], 'cumin'), false);
assert.equal(match(['Cumin Seeds', 'Indian whole spice'], 'cumin'), true);
assert.equal(match(['Cumin Seeds', 'Indian whole spice'], 'ind cumin'), true);
assert.equal(match(['Cumin Seeds'], 'cumin rice'), false);
assert.equal(match(['Chilli Powder'], 'CHILLI-POW'), true);
assert.equal(match(['Café'], 'cafe'), true);
assert.equal(match([undefined, 'Rice'], ''), true);
const { editorialSearchTitle } = load('lib/seo.ts');
assert.equal(editorialSearchTitle('How to Choose a Reliable Agricultural Exporter from India | GOPU Exports'), 'Choosing an Agricultural Exporter in India');
assert.equal(editorialSearchTitle('A future editor title'), 'A future editor title');
assert.equal(editorialSearchTitle('A future editor title | GOPU Exports'), 'A future editor title');
const { hsDisplayLabel } = load('lib/publicSpecifications.ts');
assert.equal(hsDisplayLabel('1006'), 'HS Heading (4-digit)');
assert.equal(hsDisplayLabel('1006 30 20'), 'HS Code');
assert.equal(hsDisplayLabel('0904 21 10'), 'HS Code');
const productPageSource = fs.readFileSync('app/products/[slug]/page.tsx', 'utf8');
assert.match(productPageSource, /hsDisplayLabel/);
assert.match(productPageSource, /four-digit HS heading/i);
const specificationRouteSource = fs.readFileSync('app/api/products/[id]/specification/route.ts', 'utf8');
assert.match(specificationRouteSource, /hsDisplayLabel/);
console.log('10 search/editorial checks and 5 HS-heading clarity regressions passed');

const homePage = fs.readFileSync("app/page.tsx", "utf8");
const featuredPriority = homePage.match(/const priority = \[([^\]]+)\]/)?.[1] ?? "";
assert.match(featuredPriority, /"basmati-1121-rice"/, "Homepage featured products should include 1121 Basmati Rice");
assert.doesNotMatch(featuredPriority, /"basmati-rice"/, "Homepage should not substitute generic Basmati Rice for the priority 1121 product");
const sitemapSource = fs.readFileSync("app/sitemap.ts", "utf8");
assert.match(sitemapSource, /"": IMPORT_GUIDES_REVISED/, "Homepage date must reflect current rice and spice focus");
const productsPageSource = fs.readFileSync("app/products/page.tsx", "utf8");
const productsGridSource = fs.readFileSync("components/ProductsGrid.tsx", "utf8");
assert.ok(productsPageSource.includes("ProductsGrid"), "Product catalogue page should render the product grid");
assert.ok(productsGridSource.includes("formatCommercialMoq(product)"), "Product catalogue cards should use the shared MOQ formatter");
assert.ok(sitemapSource.includes('"/products": IMPORT_GUIDES_REVISED'), "Product catalogue sitemap must reflect the current range");
assert.match(sitemapSource, /const PRODUCT_TEMPLATE_REVISED = "2026-12-19"/, "Product sitemap lastModified should reflect the public guide and catalogue links");
assert.match(sitemapSource, /const CATEGORY_TEMPLATE_REVISED = "2026-11-22"/, "Product-category sitemap lastModified should reflect the 22 Nov 2026 MOQ wording correction");
assert.match(sitemapSource, /page\.productCategory\s*\? CATEGORY_TEMPLATE_REVISED/, "Category pages with product cards should use the category-template revision date");

const { formatCommercialMoq } = load('lib/moq.ts');
const spiceMoq = "Bulk orders accepted; final quantity depends on packaging, destination, and availability";
for (const product of [
  { slug: 'cumin-seeds', title: 'Cumin Seeds', category: 'Spices', moq: '1 MT' },
  { slug: 'turmeric-fingers', title: 'Turmeric Fingers', category: 'Spices', moq: '1 MT' },
  { slug: 'turmeric-powder', title: 'Turmeric Powder', category: 'Spices', moq: '1 MT' },
  { slug: 'red-chilli', title: 'Red Chilli (Whole)', category: 'Spices', moq: '1 MT' },
]) {
  assert.equal(formatCommercialMoq(product), spiceMoq, `Category MOQ display should follow the product-page wording for ${product.slug}`);
}
assert.equal(
  formatCommercialMoq({ slug: 'basmati-1121-rice', title: '1121 Basmati Rice', category: 'Rice & Grains', moq: '1 x 20 ft container' }),
  'Bulk order; minimum quantity confirmed in quotation',
  '1121 Basmati MOQ must not present shipping modes as an order quantity'
);
assert.equal(
  formatCommercialMoq({ slug: 'non-basmati-rice', title: 'Non-Basmati Rice', category: 'Rice & Grains', moq: '1 FCL (25 MT)' }),
  'Bulk order; minimum quantity confirmed in quotation',
  'Rice MOQ copy must separate bulk ordering from shipment mode'
);
assert.equal(
  formatCommercialMoq({ slug: 'pomegranate', title: 'Pomegranate', category: 'Fresh Fruits', moq: '3 MT' }),
  'Minimum quantity confirmed in quotation',
  'Fresh-produce MOQ copy must not substitute LCL/FCL shipment options for an order quantity'
);
assert.equal(
  formatCommercialMoq({ slug: 'banana', title: 'Banana', category: 'Fresh Fruits', moq: '1 FCL (18–22 MT)' }),
  'Minimum quantity confirmed in quotation',
  'Fresh-produce MOQ copy must not present FCL as the minimum quantity'
);
assert.equal(
  formatCommercialMoq({ slug: 'fresh-potato', title: 'Fresh Potato', category: 'Fresh Vegetables', moq: '1 x 20 ft container' }),
  '1 x 20 ft container',
  'The configured fresh-potato minimum must remain unchanged'
);
assert.match(productPageSource, /if \(category\.includes\("spice"\)\) return "Bulk orders accepted";\s*if \(category\.includes\("rice"\) \|\| category\.includes\("fruit"\) \|\| category\.includes\("vegetable"\)\) return commercialMoq;/, 'Rice and produce hero MOQ must match the detailed commercial wording');
assert.match(productPageSource, /Plan LCL or FCL availability around product category, route, and buyer timeline\./, 'Shipping modes must remain separate from MOQ copy');
assert.match(specificationRouteSource, /formatCommercialMoq\(product\)/, 'Specification PDFs must use the same commercial MOQ wording');
const categoryPageSource = fs.readFileSync('app/export/[slug]/page.tsx', 'utf8');
assert.match(categoryPageSource, /MOQ: \{formatCommercialMoq\(product\)\}/, 'Category product cards must use the shared commercial MOQ formatter');
assert.doesNotMatch(categoryPageSource, /product\.moq\s*&&[^\n]*formatCommercialMoq/, 'Category MOQ fallback must not be hidden when the stored MOQ is blank');

const productEditorial = JSON.parse(fs.readFileSync("lib/productEditorial.json", "utf8"));
const targeted = ["basmati-1121-rice", "basmati-rice", "non-basmati-rice", "sona-masoori-rice", "red-chilli", "red-chilli-powder", "turmeric-fingers", "turmeric-powder", "garam-masala"];
const descriptions = targeted.map(slug => productEditorial[slug].metaDescription.after);
assert.equal(new Set(descriptions).size, targeted.length, "Every buyer-intent description should be unique");
for (const snippet of descriptions) assert.ok(snippet.length >= 80 && snippet.length <= 160, snippet);
assert.match(homePage, /Indian Rice, Red Chilli &amp; Turmeric Exports/);
assert.match(productsPageSource, /initialProducts=\{cardProducts\}/, "Do not serialize full catalogue records with the grid");
assert.match(sitemapSource, /PRIORITY_PRODUCT_SLUGS\.has\(product\.slug\)/);
console.log("Buyer-intent metadata, sitemap and catalogue payload checks passed");

const { captureLead, retryCrmAcknowledgement } = load('lib/leadCapture.ts');
for (const websiteOk of [true, false]) {
  for (const crmOk of [true, false]) {
    const failures = [];
    const result = await captureLead(
      async () => { if (!websiteOk) throw new Error('storage unavailable'); },
      async () => { if (!crmOk) throw new Error('CRM unavailable'); return { ref: 'TEST-REFERENCE' }; },
      target => failures.push(target),
    );
    assert.equal(result.websiteSaved, websiteOk);
    assert.equal(result.crm?.ref ?? null, crmOk ? 'TEST-REFERENCE' : null);
    assert.deepEqual(failures.sort(), [...(!websiteOk ? ['website'] : []), ...(!crmOk ? ['crm'] : [])].sort());
  }
}
const timeouts = [];
assert.equal(await retryCrmAcknowledgement(async timeout => {
  timeouts.push(timeout);
  if (timeouts.length === 1) throw { name: 'TimeoutError' };
  return 'confirmed';
}), 'confirmed');
assert.deepEqual(timeouts, [12000, 5000]);
let rejectedAttempts = 0;
await assert.rejects(() => retryCrmAcknowledgement(async () => {
  rejectedAttempts++;
  throw new Error('CRM rejected the request');
}));
assert.equal(rejectedAttempts, 1);
for (const path of ['app/api/inquiries/route.ts', 'app/api/quotes/route.ts']) {
  const route = fs.readFileSync(path, 'utf8');
  assert.match(route, /await captureLead\(/);
  assert.match(route, /if \(!capture\.websiteSaved && !capture\.crm\)/);
  assert.match(route, /if \(capture\.websiteSaved\) await updateLeadEmailStatus/);
  assert.match(route, /prepareLeadRequest\(req\)/);
}
const contactSource = fs.readFileSync('app/contact/ContactPageClient.tsx', 'utf8');
assert.match(contactSource, /Destination port \/ city \(optional\)/);
assert.match(contactSource, /Shipment frequency \(optional\)/);
assert.match(contactSource, /COMPANY\.whatsapp/);
assert.match(contactSource, /TurnstileWidget/);
console.log('Lead capture failure combinations, bounded CRM retry, form and security regressions passed');

assert.match(homePage, /title: \{ absolute: "Indian Rice & Spice Exporter \| GOPU Exports" \}/);
assert.match(homePage, /COMPANY\.whatsapp/);
assert.match(homePage, /mailto:\$\{COMPANY\.email\}/);

// Exercise the actual POST handlers with in-memory test doubles, not production services.
const fixtureLead = { name: 'TEST ONLY', company: 'Test importer', email: 'test@example.invalid',
  phone: '+12025550123', country: 'Canada', product_name: 'Cumin Seeds', quantity: '100 kg' };
const fixturePhone = { full_phone_e164: '+12025550123', local_phone: '2025550123',
  country_name: 'United States', country_code: 'US', dial_code: '+1', whatsapp_number_e164: '+12025550123' };

function mockLeadRoute(file, scenario) {
  const calls = { guard: 0, storage: 0, crm: 0, notifications: 0, status: 0 };
  const client = { from: () => ({ insert: async () => {
    calls.storage++;
    return { error: scenario.websiteOk ? null : { message: 'Mock storage unavailable' } };
  } }) };
  const emailDelivery = { admin: { sent: true }, customer: { sent: true } };
  const modules = {
    '@/lib/adminAuth': {},
    '@/src/lib/supabase/public': { createPublicClient: () => client },
    '@/src/lib/supabase/admin': { createAdminClient: () => client },
    '@/src/lib/supabase/data': {},
    '@/lib/leadEmail': { getLeadEmailConfigurationError: () => null, sendLeadEmails: async () => {
      calls.notifications++;
      if (scenario.emailThrows) throw new Error('Mock notification failure');
      return emailDelivery;
    } },
    '@/lib/leadStatus': { updateLeadEmailStatus: async () => { calls.status++; } },
    '@/lib/leadValidation': {
      prepareLeadRequest: async () => {
        calls.guard++;
        return scenario.blocked ? { ok: false, status: 403, error: 'Mock security rejection' } : { ok: true, body: scenario.body ?? fixtureLead };
      },
      rejectSpam: () => false,
      stringField: (body, ...keys) => keys.map(key => body[key]).find(value => typeof value === 'string' && value.trim()) || '',
      normalizeLeadPhone: () => fixturePhone,
      validateEmail: email => email.includes('@'),
      buildSourceUrl: () => 'https://gopuexports.com/contact',
      buildTimestamp: () => '2026-12-14T12:00:00.000Z',
    },
    'next/server': { NextResponse: { json: (body, init) => ({ body, status: init.status }) } },
    crypto: { randomUUID: () => 'aabbccdd-0000-4000-8000-000000000001' },
    '@/lib/crmEnquiry': { syncEnquiryToCrm: async () => {
      calls.crm++;
      if (!scenario.crmOk) throw new Error('Mock CRM unavailable');
      return { ref: 'MOCK-CRM', created: true, alerts: [] };
    } },
    '@/lib/leadCapture': { captureLead },
  };
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
  } }).outputText;
  vm.runInNewContext(code, { exports, process: { env: {} }, console: { log() {}, error() {} },
    require: name => { if (!(name in modules)) throw new Error('Unexpected module: ' + name); return modules[name]; } });
  return { POST: exports.POST, calls };
}
for (const file of ['app/api/inquiries/route.ts', 'app/api/quotes/route.ts']) {
  for (const websiteOk of [true, false]) {
    for (const crmOk of [true, false]) {
      const { POST, calls } = mockLeadRoute(file, { websiteOk, crmOk });
      const result = await POST({});
      assert.equal(result.status, websiteOk || crmOk ? 201 : 503);
      assert.equal(calls.guard, 1);
      assert.equal(calls.storage, 1);
      assert.equal(calls.crm, 1);
      assert.equal(calls.notifications, websiteOk || crmOk ? 1 : 0);
      assert.equal(calls.status, websiteOk ? 1 : 0);
      if (websiteOk || crmOk) assert.match(result.body.reference, /^GE-RFQ-/);
      assert.equal(result.body.crmReference, crmOk ? 'MOCK-CRM' : undefined);
    }
  }
  const failure = mockLeadRoute(file, { websiteOk: true, crmOk: false, emailThrows: true });
  assert.equal((await failure.POST({})).status, 201, 'Confirmed storage survives a notification exception');
  const blocked = mockLeadRoute(file, { blocked: true });
  assert.equal((await blocked.POST({})).status, 403);
  assert.equal(blocked.calls.storage + blocked.calls.crm + blocked.calls.notifications, 0, 'Security rejection must not reach any sink');
  const invalid = mockLeadRoute(file, { body: { ...fixtureLead, quantity: '' } });
  assert.equal((await invalid.POST({})).status, 400);
  assert.equal(invalid.calls.storage + invalid.calls.crm, 0);
}
console.log('Both actual enquiry POST handlers passed mocked durability, notification and rejection scenarios');

const registrationSource = fs.readFileSync('lib/company.ts', 'utf8');
const footerSource = fs.readFileSync('components/Footer.tsx', 'utf8');
assert.match(registrationSource, /\.\.\.COMPANY\.verifiedIdentifiers/);
for (const [label, key, number] of [
  ['APEDA RCMC', 'apedaRcmc', 'RCMC/APEDA/37326/2026-2027'],
  ['FSSAI Central', 'fssaiCentral', '13626999000940'],
  ['Spices Board of India (CRES)', 'spicesBoardCres', 'CRES/SBCB/30424/2026-2027'],
]) {
  assert.ok(registrationSource.includes(key + ': "' + number + '"'), label);
  assert.ok(registrationSource.includes('label: "' + label + '", value: COMPANY.' + key), label);
  assert.ok(footerSource.includes(label + ': {COMPANY.' + key + '}'), label);
}
for (const page of ['certifications', 'company-verification']) {
  const source = fs.readFileSync('app/' + page + '/page.tsx', 'utf8');
  assert.match(source, /import .*publicIdentifiers.* from "@\/lib\/company"/);
  assert.match(source, /publicIdentifiers\.map/);
  assert.ok(sitemapSource.includes('"/' + page + '": COMPANY_VERIFICATION_REVISED'));
  for (const excluded of ['Issued: 11 December 2026', 'Valid until: 10 December 2031', 'Issued: 3 December 2026', 'Fee paid up to:', 'Licensed premises:', 'Export registrations</h3>', '15/12/2026', '14/12/2029']) {
    assert.ok(!source.includes(excluded), 'Keep verification cards number-only: ' + excluded);
  }
}
const verificationPageSource = fs.readFileSync('app/company-verification/page.tsx', 'utf8');
const certificationsPageSource = fs.readFileSync('app/certifications/page.tsx', 'utf8');
assert.ok(certificationsPageSource.includes('not product-quality certifications'));
assert.ok(certificationsPageSource.includes('href="/company-verification#official-verification-contact"'));
assert.ok(verificationPageSource.includes('href="#official-verification-contact"'));
assert.ok(verificationPageSource.includes('id="official-verification-contact"'));
assert.ok(verificationPageSource.includes('mailto:${COMPANY.email}?subject='));
assert.ok(verificationPageSource.includes('href="/contact"'));
assert.ok(!verificationPageSource.includes('/contact?verification=true'));
assert.ok(!certificationsPageSource.includes('/contact?verification=true'));
assert.match(sitemapSource, /const COMPANY_VERIFICATION_REVISED = "2026-12-15"/);
const guides = fs.readFileSync('lib/categoryLandingPages.ts', 'utf8');
assert.equal(guides.match(/COMPANY\.spicesBoardCres/g)?.length, 2);
console.log('APEDA, FSSAI and Spices Board registration checks passed');


// Verify the actual analytics handler using isolated mock sinks. No test event
// reaches production, and no live credentials are required.
const crmAnalyticsPreference = load('lib/crmAnalyticsPreference.ts');
const analyticsRoute = ts.transpileModule(fs.readFileSync('app/api/analytics/events/route.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const fixtureAnalytics = {
  event_type: 'product_view',
  session_id: '97c16423-0c41-4bc2-8b9e-5457df5a1b63',
  path: '/products/cumin-seeds',
  referrer: 'https://www.google.com/search?q=private-buyer-text',
  device: 'desktop',
  browser: 'Chrome',
  metadata: { buyer_email: 'not-for-analytics@example.com', search: '?private=1' },
};
function mockAnalytics({ localOk = true, crmOk = true, env = 'production', url = 'https://fixture.vercel.app/api/website/enquiry', crmThrows = false } = {}) {
  const exports = {}, calls = { local: 0, crm: [] };
  const modules = {
    '@/lib/adminAuth': {},
    '@/lib/crmAnalyticsPreference': crmAnalyticsPreference,
    '@/src/lib/supabase/public': { createPublicClient: () => ({ from: (table) => {
      assert.equal(table, 'visitor_events');
      return { insert: async () => { calls.local++; return { error: localOk ? null : { message: 'mock' } }; } };
    } }) },
    'next/server': { NextResponse: { json: (body, init) => ({ body, status: init.status }) } },
    '@vercel/oidc': { getVercelOidcToken: async () => 'mock-oidc' },
    'node:crypto': { randomUUID: () => 'f9c3640b-c235-4f17-b35a-578dd290e4d6' },
  };
  vm.runInNewContext(analyticsRoute, {
    exports, require: (name) => {
      if (!(name in modules)) throw new Error('Unexpected analytics module: ' + name);
      return modules[name];
    }, URL, AbortSignal,
    process: { env: { VERCEL_ENV: env, CRM_ENQUIRY_URL: url, WEBSITE_ENQUIRY_SECRET: 'mock-secret',
      NEXT_PUBLIC_SUPABASE_URL: 'mock-url', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'mock-anon' } },
    console: { warn() {}, error() {} },
    fetch: async (endpoint, init) => {
      calls.crm.push({ endpoint: String(endpoint), init, body: JSON.parse(init.body) });
      if (crmThrows) throw new Error('mock network failure');
      return { ok: crmOk, status: crmOk ? 201 : 503, json: async () => ({ recorded: crmOk }) };
    },
  });
  const request = (body, origin = 'https://gopuexports.com', cookie = '') => new NextRequest('https://gopuexports.com/api/analytics/events', {
    method: 'POST', headers: { cookie, origin, 'sec-fetch-site': 'same-origin', 'content-type': 'application/json',
      'x-vercel-ip-country': 'AE', 'x-forwarded-for': '192.0.2.10' }, body: JSON.stringify(body),
  });
  return { POST: exports.POST, calls, request };
}
for (const localOk of [true, false]) {
  for (const crmOk of [true, false]) {
    const { POST, calls, request } = mockAnalytics({ localOk, crmOk });
    const result = await POST(request(fixtureAnalytics));
    assert.equal(result.status, localOk || crmOk ? 201 : 202);
    assert.equal(result.body.success, localOk || crmOk);
    assert.equal(calls.local, 1);
    assert.equal(calls.crm.length, 1);
    const [forwarded] = calls.crm;
    assert.equal(forwarded.endpoint, 'https://fixture.vercel.app/api/website/analytics');
    assert.equal(forwarded.init.headers['x-website-analytics-secret'], 'mock-secret');
    assert.equal(forwarded.init.headers['x-vercel-trusted-oidc-idp-token'], 'mock-oidc');
    assert.equal(forwarded.init.redirect, 'error');
    assert.equal(forwarded.body.eventType, 'product_view');
    assert.equal(forwarded.body.eventId, 'f9c3640b-c235-4f17-b35a-578dd290e4d6');
    assert.equal(forwarded.body.sessionId, fixtureAnalytics.session_id);
    assert.equal(forwarded.body.route, '/products/cumin-seeds');
    assert.equal(forwarded.body.referrer, 'https://www.google.com');
    assert.equal(forwarded.body.country, 'AE');
    assert.deepEqual(forwarded.body.properties, {});
    assert.ok(!JSON.stringify(forwarded.body).includes('private'));
    assert.ok(!JSON.stringify(forwarded.body).includes('example.com'));
  }
}
// Production page opened from local development. Skip only the CRM copy.
for (const referrer of [
  'http://localhost', 'http://LOCALHOST:3000/path?test=1', 'https://app.localhost.:8443/',
  'http://127.0.0.1:8080', 'http://127.1', 'http://127.0.0.2', 'http://0.0.0.0:3000',
  'http://[::1]:3000', 'http://[::ffff:127.0.0.1]', 'http://[::]',
]) {
  const { POST, calls, request } = mockAnalytics();
  for (const event_type of ['page_view', 'product_view', 'cta_click', 'whatsapp_click', 'inquiry_submit']) {
    await POST(request({ ...fixtureAnalytics, event_type, referrer }, 'https://www.gopuexports.com'));
  }
  assert.equal(calls.crm.length, 0, referrer);
  assert.equal(calls.local, 5, 'Independent website analytics is unchanged');
  await POST(request({ ...fixtureAnalytics, referrer: '' }));
  assert.equal(calls.crm.length, 1, 'Later direct visits from the same browser count');
}
for (const referrer of [
  '', undefined, 'https://localhost.example.org', 'https://127.example.org',
  'https://notlocalhost.com', 'https://example.org/localhost?q=127.0.0.1',
]) {
  const { POST, calls, request } = mockAnalytics();
  await POST(request({ ...fixtureAnalytics, event_type: 'page_view', referrer }));
  assert.equal(calls.crm.length, 1, 'Direct and public referrals reach CRM');
}
for (const origin of ['http://localhost:3000', 'http://127.0.0.1', 'http://[::1]:3000']) {
  const { POST, calls, request } = mockAnalytics();
  await POST(request({ ...fixtureAnalytics, referrer: '' }, origin));
  assert.equal(calls.crm.length, 0, origin);
}
for (const options of [{ env: 'development' }, { env: 'preview' }, { url: 'https://attacker.example/api/website/enquiry' },
  { url: 'https://fixture.vercel.app/api/website/enquiry?redirect=1' }]) {
  const { POST, calls, request } = mockAnalytics(options);
  assert.equal((await POST(request(fixtureAnalytics))).status, 201);
  assert.equal(calls.crm.length, 0);
}
for (const event of [{ ...fixtureAnalytics, path: '/admin/analytics' }, { ...fixtureAnalytics, session_id: 'bad' },
  { ...fixtureAnalytics, event_type: 'scroll_depth' }, { ...fixtureAnalytics, path: '/contact?email=private' }]) {
  const { POST, calls, request } = mockAnalytics();
  assert.equal((await POST(request(event))).status, 201);
  assert.equal(calls.crm.length, 0);
}
{
  const { POST, calls, request } = mockAnalytics({ crmThrows: true });
  assert.equal((await POST(request(fixtureAnalytics, 'https://other.example'))).status, 201);
  assert.equal(calls.crm.length, 0);
  assert.equal((await POST(request(fixtureAnalytics))).status, 201, 'CRM exception must not prevent local recording');
  assert.equal((await POST(request({ ...fixtureAnalytics, event_type: 'invalid' }))).status, 400);
  assert.equal((await POST(request({ ...fixtureAnalytics, metadata: { long: 'x'.repeat(9000) } }))).status, 413);
  assert.equal(calls.local, 2);
  assert.equal(calls.crm.length, 1);
}
{
  const { POST, calls, request } = mockAnalytics();
  await POST(request({ ...fixtureAnalytics, event_type: 'cta_click', metadata: { action: 'brochure_download', private: 'do not forward' } }));
  assert.deepEqual(calls.crm[0].body.properties, { action: 'brochure_download' });
  for (let i = 1; i < 92; i++) await POST(request(fixtureAnalytics));
  assert.equal(calls.crm.length, 90, 'CRM fan-out is bounded per warm instance');
  assert.equal(calls.local, 92, 'CRM throttling does not change legacy local collection');
}
console.log('Analytics relay: CRM contract, fallback, privacy, preview isolation, destination guard and throttling passed');

// Exercise the www CRM rewrite, the apex receiver and browser preferences
// together using Next's real cookie parser. No account or external call is used.
{
  function loadAnalyticsHandler(file, env = 'production') {
    const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const exports = {};
    const modules = {
      'next/server': { NextResponse }, '@supabase/ssr': {},
      '@vercel/oidc': { getVercelOidcToken: async () => 'mock-identity' },
      '@/lib/crmAnalyticsPreference': crmAnalyticsPreference,
    };
    vm.runInNewContext(source, {
      exports, URL, Headers, require: (name) => modules[name],
      process: { env: { VERCEL_ENV: env, GOPU_CRM_ORIGIN: 'https://fixture.vercel.app' } },
    });
    return exports;
  }
  const marker = '__Secure-gopu-crm-analytics-off';
  const workspace = (cookie, path = '/admin', host = 'www.gopuexports.com') =>
    new NextRequest('https://' + host + path, { headers: { cookie } });
  const { proxy } = loadAnalyticsHandler('proxy.ts');
  const { POST, calls, request } = mockAnalytics();
  for (const cookie of ['gopu-crm-auth=fixture', 'a=b; gopu-crm-auth.0=fixture; gopu-crm-auth.1=chunk']) {
    const rewritten = await proxy(workspace(cookie, '/admin/work'));
    assert.equal(rewritten.headers.get('x-middleware-rewrite'), 'https://fixture.vercel.app/admin/work');
    const opt = rewritten.cookies.get(marker);
    assert.equal(opt.value, '1');
    assert.equal(opt.domain, 'gopuexports.com');
    assert.equal(opt.path, '/api/analytics');
    assert.equal(opt.sameSite, 'lax');
    assert.ok(opt.secure && opt.httpOnly);
    assert.equal(opt.maxAge, 180 * 86400);
    assert.ok(!rewritten.headers.get('set-cookie').includes('fixture'));
    await POST(request(fixtureAnalytics, undefined, cookie));
    for (const event_type of ['page_view', 'inquiry_submit', 'quote_submit', 'whatsapp_click']) {
      await POST(request({ ...fixtureAnalytics, event_type }, undefined, marker + '=1'));
    }
  }
  assert.equal(calls.crm.length, 0, 'Staff and opted-out browsers skip all CRM events');
  assert.equal(calls.local, 10, 'The separate website dataset is unchanged');
  for (const cookie of ['', 'gopu-customer-auth=fixture', 'gopu-crm-auth-code-verifier=fixture',
    'gopu-crm-auth=', 'other-gopu-crm-auth=fixture', marker + '=10', 'other=' + marker + '=1']) {
    assert.equal((await proxy(workspace(cookie))).cookies.has(marker), false);
    const before = calls.crm.length;
    await POST(request(fixtureAnalytics, undefined, cookie));
    assert.equal(calls.crm.length, before + 1, 'Public traffic still reaches CRM');
  }
  const staff = 'gopu-crm-auth.0=fixture';
  assert.ok((await proxy(workspace(staff, '/admin', 'gopuexports.com'))).cookies.has(marker));
  assert.ok(!(await proxy(workspace(staff, '/crm-static/example.js'))).cookies.has(marker));
  assert.ok(!(await proxy(workspace(staff, '/admin', 'preview.vercel.app'))).cookies.has(marker));
  assert.ok(!(await loadAnalyticsHandler('proxy.ts', 'preview').proxy(workspace(staff))).cookies.has(marker));
  const prefs = loadAnalyticsHandler('app/api/analytics/preferences/route.ts');
  const site = 'https://gopuexports.com';
  const url = site + '/api/analytics/preferences';
  const form = (choice, origin = site) => new NextRequest(url + '?preference=' + choice,
    { method: 'POST', headers: { origin } });
  const initial = prefs.GET(new NextRequest(url + '?preference=exclude'));
  assert.match(initial.headers.get('cache-control'), /no-store/);
  assert.ok(!initial.headers.has('set-cookie'));
  assert.match(await initial.text(), /Exclude this browser/);
  assert.equal(prefs.POST(form('exclude', 'https://example.com')).status, 403);
  assert.equal(prefs.POST(form('invalid')).status, 400);
  const excluded = prefs.POST(form('exclude'));
  assert.equal(excluded.status, 303);
  assert.equal(excluded.headers.get('location'), url);
  assert.equal(excluded.cookies.get(marker).value, '1');
  const status = prefs.GET(new NextRequest(url, { headers: { cookie: marker + '=1' } }));
  assert.match(await status.text(), /This browser is excluded/);
  assert.equal(prefs.POST(form('include')).cookies.get(marker).maxAge, 0);
}
console.log('Staff browser exclusion, opt-out controls and customer traffic checks passed');

const trackerSrc = fs.readFileSync('components/AnalyticsTracker.tsx', 'utf8');
assert.ok(trackerSrc.includes('trackEvent("cta_click", { action: "brochure_download" })'));
assert.ok(trackerSrc.includes('window.location.origin + "/api/products/"'));


// Run the real public catalogue loader against in-memory upstream responses.
// Both live sources must be authoritative; a failed lookup must never restore a hidden item.
function mockPublicCatalogue({ details = [], visibility = [], frameworkError } = {}) {
  const exports = {}, calls = { details: [], visibility: [], warnings: [] };
  const sampleRows = [{ slug: 'cumin-seeds' }, { slug: 'mango' }];
  const query = {
    select: () => query, eq: () => query, order: () => query, in: () => query,
    abortSignal: signal => { calls.details.push(signal); return query; },
    returns: async () => {
      const response = details.shift();
      if (response instanceof Error) throw response;
      return response ?? { data: sampleRows, error: null, status: 200 };
    },
  };
  const modules = {
    'server-only': {}, react: { cache: fn => fn },
    'next/navigation': { unstable_rethrow: error => { if (error === frameworkError) throw error; } },
    './products': { PRODUCTS: sampleRows }, './publicProductCopy': { cleanPublicProduct: product => product },
    '@/src/lib/supabase/public': { createPublicClient: () => ({ from: () => query }) },
    '@/src/lib/supabase/data': { productToApi: row => row },
  };
  const code = ts.transpileModule(fs.readFileSync('lib/publicCatalogue.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(code, {
    exports, require: name => { if (!(name in modules)) throw new Error('Unexpected module: ' + name); return modules[name]; },
    URL, Error, TypeError, AbortSignal: { timeout: ms => ({ ms, aborted: false }) },
    process: { env: { NEXT_PUBLIC_SUPABASE_URL: 'mock', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'mock',
      CRM_CATALOGUE_URL: 'https://mock.invalid', CRM_CATALOGUE_PUBLISHABLE_KEY: 'mock', VERCEL: '1' } },
    console: { warn: message => calls.warnings.push(message) },
    fetch: async (_url, { signal }) => {
      calls.visibility.push(signal);
      const result = visibility.shift();
      if (result instanceof Error) throw result;
      if (typeof result === 'number') return { ok: false, status: result };
      return { ok: true, json: async () => result ?? [{ slug: 'cumin-seeds' }] };
    },
  });
  return { load: exports.getPublicProducts, calls };
}
{
  const sample = [
    { slug: "pearl-millet", title: "Pearl Millet", category: "Millets" },
    { slug: "finger-millet", title: "Finger Millet", category: "Millets" },
    { slug: "foxtail-millet", title: "Foxtail Millet", category: "Millets" },
    { slug: "new-grain", title: "Bajra", category: "Grains" },
    { slug: "red-chilli", title: "Red Chilli", category: "Spices" },
    { slug: "turmeric-fingers", title: "Turmeric Fingers", category: "Spices" },
    { slug: "basmati-1121-rice", title: "1121 Basmati Rice", category: "Rice & Grains" },
  ];
  const { load: get } = mockPublicCatalogue({ details: [{ data: sample, error: null, status: 200 }], visibility: [sample] });
  assert.equal((await get()).map(p => p.slug).join(","), "red-chilli,turmeric-fingers,basmati-1121-rice");
  for (const path of ["app/page.tsx","app/products/page.tsx","components/ProductsGrid.tsx","components/Footer.tsx","lib/exportOperationPages.ts","lib/categoryLandingPages.ts","lib/importGuides.ts","app/gopu-exports-catalogue.pdf/route.ts","app/sitemap.ts"]) {
    assert.doesNotMatch(fs.readFileSync(path, "utf8"), /millet|bajra|foxtail|milheto|الدخن|\bmijo\b/i, path);
  }
  const contact = fs.readFileSync("app/contact/page.tsx", "utf8");
  assert.match(contact, /PRODUCTS\.filter\(inPublicRange\)/);
  assert.match(contact, /!isRetiredProduct\(params.product\)/);
  console.log("Public product scope and enquiry fallback passed");
}
const timeoutError = Object.assign(new Error('mock timeout'), { name: 'TimeoutError' });
const serverError = { error: { message: 'mock upstream' }, status: 503 };
for (const scenario of [{ details: [serverError] }, { details: [timeoutError] }, { visibility: [timeoutError] }, { visibility: [503] }]) {
  const { load: get, calls } = mockPublicCatalogue(scenario);
  assert.equal((await get()).map(item => item.slug).join(','), 'cumin-seeds', 'A retry must still exclude hidden products');
  assert.deepEqual(calls.details.map(signal => signal.ms), scenario.details ? [8000, 5000] : [8000]);
  assert.deepEqual(calls.visibility.map(signal => signal.ms), scenario.visibility ? [8000, 5000] : [8000]);
  assert.notEqual(calls.details[0], calls.visibility[0], 'Independent reads must not share an abort signal');
  assert.equal(calls.warnings.length, 1);
}
for (const status of [401, 403, 429]) {
  const { load: get, calls } = mockPublicCatalogue({ visibility: [status] });
  await assert.rejects(get, /Catalogue CRM visibility: HTTP/);
  assert.equal(calls.visibility.length, 1, 'Do not retry rejected credentials or rate limits');
}
{
  const { load: get, calls } = mockPublicCatalogue({ visibility: [timeoutError, timeoutError] });
  await assert.rejects(get, /Catalogue CRM visibility: timeout \(attempt 2\)/);
  assert.equal(calls.details.length, 1);
  assert.equal(calls.visibility.length, 2);
}
{
  const { load: get, calls } = mockPublicCatalogue({ details: [serverError, serverError] });
  await assert.rejects(get, /Catalogue website details: HTTP 503 \(attempt 2\)/);
  assert.equal(calls.details.length, 2);
  assert.equal(calls.visibility.length, 1);
}
for (const scenario of [{ visibility: [[]] }, { details: [{ data: [], error: null, status: 200 }] }]) {
  const { load: get, calls } = mockPublicCatalogue(scenario);
  assert.equal((await get()).length, 0, 'A successful empty response must remain empty');
  assert.equal(calls.details.length, 1);
  assert.equal(calls.visibility.length, 1);
}
{
  const frameworkError = new Error('Mock Next.js dynamic prerender bailout');
  const { load: get, calls } = mockPublicCatalogue({ visibility: [frameworkError], frameworkError });
  await assert.rejects(get, error => error === frameworkError, 'Next.js control-flow errors must escape unchanged');
  assert.equal(calls.visibility.length, 1);
  assert.equal(calls.warnings.length, 0);
}
console.log('Public catalogue: independent bounded retries, source failures, live visibility and framework bailout regressions passed');

// Public pages must ship their content in the first HTML response, not inside a hidden streamed block
// behind a "Loading…" placeholder (non-Google crawlers and link previews skip hidden content).
for (const file of ["app/loading.tsx", "app/products/loading.tsx", "app/products/[slug]/loading.tsx", "app/blog/loading.tsx", "app/blog/[slug]/loading.tsx"]) {
  assert.equal(fs.existsSync(file), false, `${file} would stream public content behind a loading fallback`);
}
for (const file of ["app/page.tsx", "app/products/page.tsx"]) {
  assert.doesNotMatch(fs.readFileSync(file, "utf8"), /<Suspense/, `${file} should render the catalogue directly for crawlers`);
}
assert.match(fs.readFileSync("app/layout.tsx", "utf8"), /GOOGLE_SITE_VERIFICATION/, "Layout should expose Search Console verification");
console.log("Crawler-visible rendering checks passed");

// The downloadable export catalogue must stay linked and discoverable.
assert.ok(fs.existsSync("app/gopu-exports-catalogue.pdf/route.ts"), "Catalogue PDF route should exist");
assert.match(fs.readFileSync("app/page.tsx", "utf8"), /\/gopu-exports-catalogue\.pdf/, "Homepage should link the catalogue PDF");
assert.match(fs.readFileSync("app/products/page.tsx", "utf8"), /\/gopu-exports-catalogue\.pdf/, "Products page should link the catalogue PDF");
assert.match(fs.readFileSync("app/sitemap.ts", "utf8"), /"\/gopu-exports-catalogue\.pdf"/, "Sitemap should list the catalogue PDF");
console.log("Catalogue PDF checks passed");

// The enquiry form lists the full catalogue (grouped by category), not a hard-coded shortlist.
const contactClient = fs.readFileSync("app/contact/ContactPageClient.tsx", "utf8");
assert.doesNotMatch(contactClient, /\["Whole Red Chilli","Red Chilli Powder"/, "Enquiry product list must not be hard-coded");
assert.match(contactClient, /<optgroup/, "Enquiry product list should be grouped by category");
assert.match(fs.readFileSync("app/contact/page.tsx", "utf8"), /getPublicProducts/, "Enquiry form should load products from the live catalogue");
{
  const code = ts.transpileModule(fs.readFileSync("lib/productCategoryOrder.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const mod = { exports: {} };
  vm.runInNewContext(code, { exports: mod.exports, module: mod });
  const groups = mod.exports.groupProductTitles([
    { title: "Pearl Millet", category: "Millets" }, { title: "Black Pepper", category: "Spices" },
    { title: "Finger Millet", category: "Millets" }, { title: "Black Pepper", category: "Spices" }, { title: " ", category: "Spices" },
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(groups)), [{ category: "Spices", products: ["Black Pepper"] }, { category: "Millets", products: ["Finger Millet", "Pearl Millet"] }]);
}
console.log("Enquiry product list checks passed");

// Product image discovery never includes signed, third-party or private files.
{
  const code = ts.transpileModule(fs.readFileSync("lib/catalogueImages.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  const origin = "https://gopuexports.com";
  vm.runInNewContext(code, { exports, URL, require: () => ({ SITE_URL: origin }) });
  const images = exports.catalogueImages;
  const cdn = "https://fqepkwnjdlmauskofafd.supabase.co/storage/v1/object/public/products/";
  assert.equal(images("/products/rice.webp")[0], origin + "/products/rice.webp");
  assert.equal(images(cdn + "whole.jpg")[0], cdn + "whole.jpg");
  assert.equal(images("/products/rice&spices.png")[0], origin + "/products/rice&amp;spices.png");
  for (const bad of [undefined, "", "https://[", "//other.example/products/a.jpg",
    "/admin/file.jpg", "/products/../private/a.jpg", cdn + "a.jpeg?token=test",
    cdn.replace("/public/", "/sign/") + "a.jpeg"]) assert.equal(images(bad), undefined);
  assert.ok(sitemapSource.includes("images: catalogueImages(product.image)"));
  const layout = fs.readFileSync("app/layout.tsx", "utf8");
  assert.ok(layout.includes("identifier: publicIdentifiers.map"));
  assert.match(layout, /sameAs:[\s\S]*COMPANY\.social\.linkedin[\s\S]*COMPANY\.social\.instagram/);
}
console.log("Catalogue image and company identity checks passed");

{
  const { relatedProducts, IMPORT_GUIDES, PRODUCT_GUIDES, productGuide } = load("lib/buyerGuides.ts");
  const publicRice = ["a", "b", "c", "d", "e"].map(slug => ({ slug, category: "Rice & Grains" }));
  const catalogue = [...publicRice, { slug: "spice", category: "Spices" }];
  const slugs = item => Array.from(relatedProducts(item, catalogue), p => p.slug);
  assert.deepEqual(slugs(publicRice[3]), ["e", "a", "b"]);
  assert.deepEqual(slugs({ ...publicRice[0], related: ["hidden", "a", "c"] }), ["c"]);
  assert.deepEqual(slugs({ ...publicRice[0], related: ["hidden"] }), []);
  assert.deepEqual(slugs(catalogue.at(-1)), []);
  for (const slug of ["turmeric-powder", "ginger-powder"]) {
    assert.equal(productGuide({ slug, category: "Spices" }).href, "/export/spice-powder-exporter-india");
  }
  for (const slug of ["turmeric-fingers", "red-chilli", "cumin-seeds"]) {
    assert.equal(productGuide({ slug, category: "Spices" }).href, "/export/spice-exporters-from-india");
  }
  assert.equal(PRODUCT_GUIDES.Millets, undefined);
  assert.equal(IMPORT_GUIDES["indian-millets-export-types-uses-global-demand"], undefined);
  assert.equal(PRODUCT_GUIDES.Spices.href, "/export/spice-exporters-from-india");
  assert.ok(sitemapSource.includes('"/markets": IMPORT_GUIDES_REVISED'));
  assert.ok(sitemapSource.includes("latestRevision(PRODUCT_TEMPLATE_REVISED, product.updatedAt)"));
  const markets = fs.readFileSync("app/markets/page.tsx", "utf8");
  assert.ok(markets.includes("href={MARKET_PRODUCTS[p]}"));
  assert.equal((markets.match(/flag: "/g) || []).length, 16);
  const js = ts.transpileModule(fs.readFileSync("lib/publicProductCopy.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const exports = {};
  vm.runInNewContext(js, { exports, require: path => {
    assert.equal(path, "./productEditorial.json");
    return productEditorial;
  } });
  for (const field of ["description", "metaDescription"]) {
    const revised = Object.entries(productEditorial).filter(([, entry]) => typeof entry[field]?.previousAfter === "string");
    assert.ok(revised.length >= (field === "description" ? 37 : 29));
    assert.equal(new Set(revised.map(([, entry]) => entry[field].after)).size, revised.length);
    for (const [slug, entry] of revised) {
      const { before, previousAfter, after } = entry[field];
      const render = value => exports.cleanPublicProduct({ slug, [field]: value })[field];
      assert.equal(render(before), after, slug);
      assert.equal(render(previousAfter), after, slug);
      assert.equal(render("Custom copy from the editor"), "Custom copy from the editor", slug);
      if (field === "metaDescription") assert.ok(after.length >= 80 && after.length <= 160, slug);
    }
  }
  console.log("Public product discovery, market links and exact editorial replacements passed");
}

{
  const { GUIDE_SLUGS, TRANSLATIONS, IMPORT_COMPARISONS, guidePath, guideAlternates, isGuide, isTranslation } = load("lib/importGuides.ts");
  const paths = new Set();
  const titles = new Set();
  const descriptions = new Set();
  for (const slug of GUIDE_SLUGS) {
    assert.ok(isGuide(slug));
    const english = guideAlternates(slug, "en");
    assert.equal(english.languages["x-default"], english.canonical);
    assert.deepEqual(Object.keys(english.languages).sort(), ["ar", "en", "es", "pt-BR", "x-default"]);
    for (const lang of ["en", ...TRANSLATIONS]) {
      const { canonical, languages } = guideAlternates(slug, lang);
      assert.equal(canonical, guidePath(slug, lang));
      assert.deepEqual(languages, english.languages);
      assert.ok(Object.values(languages).includes(canonical));
      paths.add(canonical);
      const guide = IMPORT_COMPARISONS[lang][slug];
      titles.add(guide.title);
      descriptions.add(guide.desc);
      assert.deepEqual(guide.rows.map(r => r.slug), IMPORT_COMPARISONS.en[slug].rows.map(r => r.slug));
      for (const row of guide.rows) {
        assert.ok(productEditorial[row.slug], row.slug);
        assert.ok(row.use.length > 20 && row.spec.length > 25);
      }
    }
  }
  assert.equal(paths.size, 8);
  assert.equal(isGuide("millet-suppliers-india"), false);
  assert.equal(titles.size, paths.size);
  assert.equal(descriptions.size, paths.size);
  assert.equal(isGuide("constructor"), false);
  assert.equal(isTranslation("en"), false);
  assert.equal(isTranslation("unknown"), false);
  assert.match(sitemapSource, /\.\.\.translatedRoutes/);
  const { packCount } = load("lib/packCount.ts");
  for (const [kg, grams, full, left] of [["1000", "25000", 40, 0], ["1000", "500", 2000, 0], ["١٠", "٣٠٠٠", 3, 1000], ["1", "25000", 0, 1000]]) {
    const result = packCount(kg, grams);
    assert.equal(result.full, full);
    assert.equal(result.remaining, left);
  }
  for (const invalid of ["", "0", "-1", "1.25", "1e3", "1,000", "1234567890"]) {
    assert.equal(packCount(invalid, "500"), null);
    assert.equal(packCount("1000", invalid), null);
  }
  console.log("International guides, reciprocal alternates and pack calculations passed");
}
