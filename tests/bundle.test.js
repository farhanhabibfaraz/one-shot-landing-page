import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import { bundleSource } from '../scripts/bundle.js';

test('browser bundle runs and exposes the API', () => {
  const window = {};
  vm.runInNewContext(bundleSource(), { window, Intl, URL, JSON, Date, Math, Number, String, Object, Array, Set });
  const O = window.OneShot;
  for (const fn of ['renderPage', 'validateConfig', 'createStarterConfig', 'buildPrompt', 'extractJson']) assert.equal(typeof O[fn], 'function', fn);
  assert.ok(Object.keys(O.EXAMPLES).length >= 3);
  const html = O.renderPage(O.EXAMPLES.honey);
  assert.match(html, /Wild Forest Honey/);
  assert.ok(html.includes('data:image/svg+xml;base64,'), 'example assets are inlined');
});

test('dist/oneshot-builder.html is up to date (run: npm run build:builder)', () => {
  const tpl = fs.readFileSync('builder/builder.html', 'utf8');
  const built = fs.readFileSync('dist/oneshot-builder.html', 'utf8');
  const expected = tpl.replace('/*__ONESHOT_BUNDLE__*/', () => bundleSource().replace(/<\/script/gi, '<\\/script'));
  assert.ok(built === expected, 'dist/oneshot-builder.html is stale — run `npm run build:builder` and commit the result');
});
