import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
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
assert.match(sitemapSource, /"": BUYER_INTENT_REVISED/, "Homepage sitemap date must reflect the buyer-intent revision");
const productsPageSource = fs.readFileSync("app/products/page.tsx", "utf8");
const productsGridSource = fs.readFileSync("components/ProductsGrid.tsx", "utf8");
assert.ok(productsPageSource.includes("ProductsGrid"), "Product catalogue page should render the product grid");
assert.ok(productsGridSource.includes("formatCommercialMoq(product)"), "Product catalogue cards should use the shared MOQ formatter");
assert.ok(sitemapSource.includes('"/products": "2026-11-22"'), "Product catalogue sitemap lastModified should reflect the 22 Nov 2026 MOQ card update");
assert.match(sitemapSource, /const PRODUCT_TEMPLATE_REVISED = "2026-11-22"/, "Product sitemap lastModified should reflect the 22 Nov 2026 MOQ wording correction");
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
assert.match(homePage, /Indian Rice, Spices &amp; Agricultural Exports/);
assert.match(productsPageSource, /initialProducts=\{cardProducts\}/, "Do not serialize full catalogue records with the grid");
assert.match(sitemapSource, /PRIORITY_PRODUCT_SLUGS\.has\(slug\)/);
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

const compliancePage = fs.readFileSync('app/certifications/page.tsx', 'utf8');
assert.match(compliancePage, /\.\.\.COMPANY\.verifiedIdentifiers/);
assert.match(compliancePage, /publicIdentifiers\.map/);
for (const detail of [
  'label: "APEDA RCMC", value: COMPANY.apedaRcmc',
  'label: "FSSAI Central", value: COMPANY.fssaiCentral',
]) assert.ok(compliancePage.includes(detail), 'Published registration detail: ' + detail);
for (const excluded of ['Issued: 11 December 2026', 'Valid until: 10 December 2031', 'Issued: 3 December 2026', 'Fee paid up to:', 'Licensed premises:', 'Export registrations</h3>']) {
  assert.ok(!compliancePage.includes(excluded), 'Keep verification cards number-only: ' + excluded);
}
assert.ok(compliancePage.includes('not product-quality certifications'));
assert.match(sitemapSource, /"\/certifications": "2026-12-14"/);
console.log('APEDA and FSSAI number-only cards in the shared verification grid passed');

const registrationSource = fs.readFileSync('lib/company.ts', 'utf8');
const footerSource = fs.readFileSync('components/Footer.tsx', 'utf8');
assert.ok(registrationSource.includes('apedaRcmc: "RCMC/APEDA/37326/2026-2027"'));
assert.ok(registrationSource.includes('fssaiCentral: "13626999000940"'));
for (const detail of ['IEC: {COMPANY.iec}', 'CIN: {COMPANY.cin}', 'GST: {COMPANY.gst}', 'APEDA RCMC: {COMPANY.apedaRcmc}', 'FSSAI Central: {COMPANY.fssaiCentral}']) {
  assert.ok(footerSource.includes(detail), 'Footer registration: ' + detail);
}
console.log('Footer and compliance page share the same APEDA and FSSAI identifiers');

const companyVerificationSource = fs.readFileSync('app/company-verification/page.tsx', 'utf8');
assert.match(companyVerificationSource, /\.\.\.COMPANY\.verifiedIdentifiers/);
assert.match(companyVerificationSource, /publicIdentifiers\.map/);
for (const entry of ['label: "APEDA RCMC", value: COMPANY.apedaRcmc, status: "Issued"', 'label: "FSSAI Central", value: COMPANY.fssaiCentral, status: "Issued"']) {
  assert.ok(companyVerificationSource.includes(entry), 'Company verification registration: ' + entry);
}
assert.match(sitemapSource, /const COMPANY_VERIFICATION_REVISED = "2026-12-14"/);
console.log('Company verification includes the same number-only APEDA and FSSAI cards');
