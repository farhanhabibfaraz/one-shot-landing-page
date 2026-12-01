import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPage, resolveCta, normalizeConfig } from '../src/render.js';

const base = { business: { name: 'Acme' }, product: { name: 'Widget', price: 10, currency: 'USD' } };

test('renders a complete HTML document', () => {
  const html = renderPage(base);
  assert.match(html, /^<!doctype html>/);
  assert.match(html, /<title>Widget \| Acme<\/title>/);
  assert.match(html, /<\/html>\s*$/);
});

test('escapes HTML in user content (XSS safe)', () => {
  const html = renderPage({ ...base, product: { ...base.product, name: '<script>alert(1)</script>' }, hero: { headline: '<img src=x onerror=alert(1)>' } });
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(!html.includes('<img src=x onerror'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
});

test('blocks javascript: URLs', () => {
  const html = renderPage({ ...base, cta: { type: 'link', url: 'javascript:alert(1)' } });
  assert.ok(!html.includes('javascript:alert'));
});

test('JSON-LD cannot break out of its script tag', () => {
  const html = renderPage({ ...base, product: { ...base.product, description: '</script><script>alert(1)</script>' } });
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
  assert.ok(!ld.includes('</script>'));
  assert.equal(JSON.parse(ld).description, '</script><script>alert(1)</script>');
});

test('omits sections without content', () => {
  const html = renderPage(base);
  for (const id of ['id="faq"', 'id="reviews"', 'id="pricing"', 'id="order"', 'id="gallery"']) assert.ok(!html.includes(id), id);
});

test('renders optional sections when present', () => {
  const html = renderPage({
    ...base,
    faq: { items: [{ q: 'Q1?', a: 'A1' }] },
    testimonials: { items: [{ quote: 'Great', name: 'Ann' }] },
    pricing: { plans: [{ name: 'Basic', price: 10 }] },
    features: { items: [{ icon: 'truck', title: 'Fast' }] },
  });
  assert.ok(html.includes('id="faq"'));
  assert.ok(html.includes('id="reviews"'));
  assert.ok(html.includes('id="pricing"'));
  assert.ok(html.includes('"@type":"FAQPage"'));
});

test('custom section order is respected', () => {
  const html = renderPage({ ...base, sections: ['hero', 'faq', 'features'], faq: { items: [{ q: 'Q?', a: 'A' }] }, features: { items: [{ title: 'F' }] } });
  assert.ok(html.indexOf('id="faq"') < html.indexOf('id="features"'));
});

test('shows discount when compareAtPrice is higher', () => {
  const html = renderPage({ ...base, product: { ...base.product, price: 75, compareAtPrice: 100 } });
  assert.match(html, /Save 25%/);
});

test('resolveCta picks sensible defaults', () => {
  assert.equal(resolveCta(normalizeConfig({ ...base, business: { name: 'A', whatsapp: '+1 555 123 4567' } })).href.startsWith('https://wa.me/15551234567'), true);
  assert.equal(resolveCta(normalizeConfig({ ...base, order: {} })).href, '#order');
  assert.equal(resolveCta(normalizeConfig({ ...base, cta: { url: 'https://buy.stripe.com/x' } })).href, 'https://buy.stripe.com/x');
});

test('labels can be translated', () => {
  const html = renderPage({ ...base, labels: { faqTitle: 'Preguntas frecuentes' }, faq: { items: [{ q: '¿Q?', a: 'A' }] } });
  assert.ok(html.includes('Preguntas frecuentes'));
});

test('RTL languages get dir="rtl"', () => {
  assert.match(renderPage({ ...base, seo: { lang: 'ar' } }), /<html lang="ar" dir="rtl">/);
});

test('preview mode skips analytics and custom code', () => {
  const cfg = { ...base, analytics: { ga4: 'G-ABC1234' }, headHtml: '<meta name="x-custom">' };
  assert.ok(renderPage(cfg).includes('googletagmanager'));
  assert.ok(renderPage(cfg).includes('x-custom'));
  assert.ok(!renderPage(cfg, { preview: true }).includes('googletagmanager'));
  assert.ok(!renderPage(cfg, { preview: true }).includes('x-custom'));
});

test('order form renders plan selector when pricing exists', () => {
  const html = renderPage({ ...base, business: { name: 'A', whatsapp: '+8801700000000' }, order: {}, pricing: { plans: [{ name: 'Big', price: 20 }] } });
  assert.match(html, /<select id="f-plan" name="plan"/);
  assert.match(html, /data-plan="Big"/);
});
