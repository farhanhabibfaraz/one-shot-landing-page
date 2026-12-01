// Bundles src/*.js into a single browser script (no build tools needed)
// and inlines it into builder/builder.html → dist/oneshot-builder.html.
// The result is ONE file that works offline: double-click to open.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Order matters: each module may only use names defined above it.
const MODULES = ['utils.js', 'themes.js', 'icons.js', 'render.js', 'validate.js', 'starter.js', 'prompt.js'];
const PUBLIC_API = [
  'renderPage', 'validateConfig', 'createStarterConfig', 'buildPrompt', 'extractJson', 'esc',
  'THEMES', 'FONT_PAIRS', 'RADII', 'resolveTheme', 'DEFAULT_SECTION_ORDER', 'DEFAULT_LABELS', 'ICON_NAMES', 'VERSION',
];

function stripModuleSyntax(code, file) {
  const out = code
    .replace(/^import\s[\s\S]*?from\s+['"][^'"]+['"];?[ \t]*$/gm, '')
    .replace(/^export\s+(?=(async\s+)?function|const|let|class)/gm, '');
  if (/^\s*(import|export)\s/m.test(out)) throw new Error(`Unsupported import/export syntax left in src/${file}`);
  return out;
}

/** Turn relative image paths in an example config into data: URLs so they work inside the builder. */
function inlineAssets(node, baseDir) {
  if (typeof node === 'string') {
    if (/^assets\/[\w./-]+\.(svg|png|jpe?g|webp)$/i.test(node)) {
      const file = path.join(baseDir, node);
      if (fs.existsSync(file)) {
        const ext = path.extname(file).slice(1).toLowerCase();
        const mime = ext === 'svg' ? 'image/svg+xml' : ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
        return `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
      }
    }
    return node;
  }
  if (Array.isArray(node)) return node.map((x) => inlineAssets(x, baseDir));
  if (node && typeof node === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(node)) if (k !== '$schema') out[k] = inlineAssets(v, baseDir);
    return out;
  }
  return node;
}

export function loadExamples() {
  const dir = path.join(ROOT, 'examples');
  const examples = {};
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    const cfg = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    examples[file.replace(/\.json$/, '')] = inlineAssets(cfg, dir);
  }
  return examples;
}

export function bundleSource({ withExamples = true } = {}) {
  const parts = MODULES.map((file) => {
    const code = fs.readFileSync(path.join(ROOT, 'src', file), 'utf8');
    return `// ---- src/${file} ----\n${stripModuleSyntax(code, file)}`;
  });
  const examples = withExamples ? JSON.stringify(loadExamples()).replace(/</g, '\\u003c') : '{}';
  return `/*! OneShot Landing — MIT License — bundled from src/ by scripts/bundle.js. Do not edit by hand. */
window.OneShot = (function () {
'use strict';
${parts.join('\n')}
const EXAMPLES = ${examples};
return { ${[...PUBLIC_API, 'EXAMPLES'].join(', ')} };
})();`;
}

export function buildBuilder(outFile = path.join(ROOT, 'dist', 'oneshot-builder.html')) {
  const template = fs.readFileSync(path.join(ROOT, 'builder', 'builder.html'), 'utf8');
  if (!template.includes('/*__ONESHOT_BUNDLE__*/')) throw new Error('builder/builder.html is missing the /*__ONESHOT_BUNDLE__*/ marker.');
  const html = template.replace('/*__ONESHOT_BUNDLE__*/', () => bundleSource().replace(/<\/script/gi, '<\\/script'));
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html);
  return { outFile, bytes: Buffer.byteLength(html) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { outFile, bytes } = buildBuilder();
  console.log(`✔ Built ${path.relative(process.cwd(), outFile)} (${(bytes / 1024).toFixed(1)} KB)`);
}
