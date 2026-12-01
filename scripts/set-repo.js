// Replace the YOUR-USERNAME/oneshot-landing placeholder everywhere with your
// real GitHub "owner/repo".   Usage:  npm run setup:repo -- janedoe/oneshot-landing

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = process.argv[2];
if (!target || !/^[\w.-]+\/[\w.-]+$/.test(target)) {
  console.error('Usage: npm run setup:repo -- <owner>/<repo>   e.g. npm run setup:repo -- janedoe/oneshot-landing');
  process.exit(1);
}
const [owner, repo] = target.split('/');
const SKIP = new Set(['node_modules', '.git', '_site']);
const EXT = /\.(md|js|json|html|yml|yaml|txt)$/i;
let changed = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (EXT.test(entry.name) && entry.name !== 'set-repo.js' && entry.name !== 'package-lock.json') {
      const before = fs.readFileSync(full, 'utf8');
      const after = before
        .replaceAll('YOUR-USERNAME/oneshot-landing', `${owner}/${repo}`)
        .replaceAll('YOUR-USERNAME.github.io/oneshot-landing', `${owner.toLowerCase()}.github.io/${repo}`)
        .replaceAll('YOUR-USERNAME', owner);
      if (after !== before) { fs.writeFileSync(full, after); changed += 1; console.log(`  updated ${path.relative(ROOT, full)}`); }
    }
  }
}
walk(ROOT);
console.log(`\n✔ Replaced placeholders in ${changed} file(s). Now run: npm run build:builder`);
