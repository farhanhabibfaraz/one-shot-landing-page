import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esc, safeUrl, formatMoney, toNumber, percentOff, readableOn, extractJson, youtubeId, whatsappLink, rich } from '../src/utils.js';
import { createStarterConfig } from '../src/starter.js';
import { buildPrompt } from '../src/prompt.js';
import { validateConfig } from '../src/validate.js';

test('esc', () => assert.equal(esc(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;'));
test('rich allows bold only after escaping', () => assert.equal(rich('**hi** <b>'), '<strong>hi</strong> &lt;b&gt;'));

test('safeUrl', () => {
  assert.equal(safeUrl('https://a.com'), 'https://a.com');
  assert.equal(safeUrl('assets/x.png'), 'assets/x.png');
  assert.equal(safeUrl('#order'), '#order');
  assert.equal(safeUrl('javascript:alert(1)'), '');
  assert.equal(safeUrl(' JaVaScRiPt:alert(1)'), '');
  assert.equal(safeUrl('data:text/html;base64,AAAA', { allowData: true }), '');
  assert.equal(safeUrl('data:image/png;base64,AAAA'), '');
  assert.equal(safeUrl('data:image/png;base64,AAAA', { allowData: true }), 'data:image/png;base64,AAAA');
});

test('numbers and money', () => {
  assert.equal(toNumber('1,299.50'), 1299.5);
  assert.equal(toNumber('1.299,50'), 1299.5);
  assert.equal(formatMoney(24, 'USD'), '$24');
  assert.equal(formatMoney(24.5, 'EUR', 'en-IE'), '€24.50');
  assert.equal(percentOff(75, 100), 25);
  assert.equal(percentOff(100, 75), 0);
});

test('readableOn picks contrasting text', () => {
  assert.equal(readableOn('#111111'), '#ffffff');
  assert.equal(readableOn('#facc15'), '#111111');
});

test('extractJson handles AI chatter, fences, trailing commas', () => {
  assert.deepEqual(extractJson('Here you go:\n```json\n{"a": [1, 2,],}\n```\nEnjoy!'), { a: [1, 2] });
  assert.throws(() => extractJson('no json here'));
});

test('youtubeId and whatsappLink', () => {
  assert.equal(youtubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(youtubeId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(whatsappLink('+880 1700-000000', 'Hi'), 'https://wa.me/8801700000000?text=Hi');
});

test('starter config is valid and invents nothing', () => {
  for (const orderMethod of ['whatsapp', 'form', 'link', 'email']) {
    const cfg = createStarterConfig({ businessName: 'Shop', productName: 'Mug', price: '12', benefits: 'Big - holds 500 ml\nTough - dishwasher safe', whatsapp: '+15551234567', email: 'a@b.co', checkoutUrl: 'https://pay.example.com', orderMethod });
    assert.deepEqual(validateConfig(cfg).errors, [], orderMethod);
    assert.equal(cfg.testimonials, undefined);
    assert.equal(cfg.product.rating, undefined);
    assert.equal(cfg.features.items[0].title, 'Big');
  }
});

test('prompt contains the brief and honesty rules', () => {
  const p = buildPrompt('Handmade candles, $24');
  assert.ok(p.includes('Handmade candles, $24'));
  assert.ok(p.includes('NEVER invent testimonials'));
});
