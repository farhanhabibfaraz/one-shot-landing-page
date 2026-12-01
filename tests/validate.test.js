import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { validateConfig } from '../src/validate.js';

test('rejects non-objects', () => {
  assert.equal(validateConfig(null).valid, false);
  assert.equal(validateConfig([]).valid, false);
});

test('requires business and product names', () => {
  const r = validateConfig({ business: {}, product: {} });
  assert.equal(r.valid, false);
  assert.ok(r.errors.some((e) => e.includes('business.name')));
  assert.ok(r.errors.some((e) => e.includes('product.name')));
});

test('catches common mistakes', () => {
  const r = validateConfig({
    business: { name: 'A', whatsapp: '123' },
    product: { name: 'B', price: 'cheap', currency: 'DOLLARS' },
    theme: { preset: 'neon', primary: 'red' },
    cta: { type: 'link' },
    sections: ['hero', 'blog'],
  });
  const all = r.errors.join('\n');
  for (const s of ['whatsapp', 'product.price', 'currency', 'theme.preset', 'theme.primary', 'cta.url', 'Unknown section']) assert.ok(all.includes(s), s);
});

test('warns about placeholder testimonials', () => {
  const r = validateConfig({ business: { name: 'A' }, product: { name: 'B', price: 1 }, testimonials: { items: [{ quote: 'Lorem ipsum', name: '[Customer]' }] } });
  assert.ok(r.warnings.some((w) => w.includes('real customer reviews')));
});

test('every example config is valid', () => {
  for (const f of fs.readdirSync('examples').filter((x) => x.endsWith('.json'))) {
    const r = validateConfig(JSON.parse(fs.readFileSync(`examples/${f}`, 'utf8')));
    assert.deepEqual(r.errors, [], f);
  }
});

test('site/oneshot.json is valid', () => {
  assert.deepEqual(validateConfig(JSON.parse(fs.readFileSync('site/oneshot.json', 'utf8'))).errors, []);
});
