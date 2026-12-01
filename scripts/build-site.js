// Builds the public website for GitHub Pages into _site/:
//   _site/index.html            → the project homepage (itself made with OneShot Landing!)
//   _site/builder/index.html    → the no-install web builder
//   _site/examples/<name>/      → every example rendered as a live demo

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPage } from '../src/render.js';
import { validateConfig } from '../src/validate.js';
import { buildBuilder } from './bundle.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '_site');

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// 1. builder
buildBuilder(path.join(OUT, 'builder', 'index.html'));
console.log('✔ builder/');

// 2. examples
const exDir = path.join(ROOT, 'examples');
const names = fs.readdirSync(exDir).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''));
for (const name of names) {
  const cfg = JSON.parse(fs.readFileSync(path.join(exDir, `${name}.json`), 'utf8'));
  const report = validateConfig(cfg);
  if (!report.valid) throw new Error(`examples/${name}.json is invalid:\n${report.errors.join('\n')}`);
  const dir = path.join(OUT, 'examples', name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), renderPage(cfg));
  fs.cpSync(path.join(exDir, 'assets'), path.join(dir, 'assets'), { recursive: true });
  console.log(`✔ examples/${name}/`);
}

// 3. homepage
const home = JSON.parse(fs.readFileSync(path.join(ROOT, 'site', 'oneshot.json'), 'utf8'));
fs.writeFileSync(path.join(OUT, 'index.html'), renderPage(home));
if (fs.existsSync(path.join(ROOT, 'docs', 'images'))) fs.cpSync(path.join(ROOT, 'docs', 'images'), path.join(OUT, 'images'), { recursive: true });
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log('✔ index.html');
console.log(`\nSite ready in ${path.relative(process.cwd(), OUT)}/ — preview with: node bin/oneshot.js serve _site`);
