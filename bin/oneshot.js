#!/usr/bin/env node
// OneShot Landing — command line interface.
// Zero runtime dependencies (the optional `ai` command uses the Anthropic SDK).

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import readline from 'node:readline/promises';
import { renderPage, VERSION } from '../src/render.js';
import { validateConfig } from '../src/validate.js';
import { createStarterConfig } from '../src/starter.js';
import { buildPrompt, buildRepairPrompt, SYSTEM_PROMPT } from '../src/prompt.js';
import { THEMES, FONT_PAIRS } from '../src/themes.js';
import { ICON_NAMES } from '../src/icons.js';
import { extractJson, isRelativeAsset, slugify } from '../src/utils.js';


// ---------------------------------------------------------------------------
// tiny terminal helpers
// ---------------------------------------------------------------------------
const tty = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (s) => (tty ? `\x1b[${code}m${s}\x1b[0m` : String(s));
const bold = paint(1);
const dim = paint(2);
const green = paint(32);
const yellow = paint(33);
const red = paint(31);
const cyan = paint(36);
const log = (...a) => console.log(...a);
const ok = (m) => log(`${green('✔')} ${m}`);
const warn = (m) => log(`${yellow('⚠')} ${m}`);
const fail = (m) => console.error(`${red('✖')} ${m}`);

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      if (v !== undefined) args[k] = v;
      else if (argv[i + 1] && !argv[i + 1].startsWith('-')) args[k] = argv[++i];
      else args[k] = true;
    } else if (a.startsWith('-') && a.length === 2) {
      const map = { o: 'out', p: 'port', h: 'help', v: 'version', m: 'model', f: 'force', w: 'watch' };
      const k = map[a[1]] || a[1];
      if (['out', 'port', 'model'].includes(k) && argv[i + 1]) args[k] = argv[++i];
      else args[k] = true;
    } else args._.push(a);
  }
  return args;
}

const HELP = `
${bold('OneShot Landing')} ${dim(`v${VERSION}`)} — one product, one config, one beautiful landing page.

${bold('Usage')}
  oneshot new [folder]                 Answer a few questions → product.json + index.html
  oneshot ai "<product brief>"         Let Claude write the whole page (needs ANTHROPIC_API_KEY)
  oneshot prompt                       Print the copy-paste prompt for ChatGPT / Claude / Gemini
  oneshot build [product.json]         Build the landing page (default output: ./dist)
  oneshot dev [product.json]           Build + live preview with auto-reload
  oneshot validate [product.json]      Check your config for mistakes and tips
  oneshot serve [folder]               Serve a folder at http://localhost:3000
  oneshot themes                       List themes, fonts and icons

${bold('Options')}
  -o, --out <dir>        Output folder (build / new / ai)
  -p, --port <n>         Port for serve / dev (default 3000)
  -f, --force            Build even if the config has errors
  -m, --model <id>       Claude model for "ai" (default: claude-opus-5-5)
      --brief-file <f>   Read the product brief from a text file (ai / prompt)
  -h, --help             Show help
  -v, --version          Show version

${bold('Examples')}
  oneshot new my-candle-page
  oneshot ai "Handmade lavender soy candle, 40h burn, $24, ships in 2 days, buy at https://buy.stripe.com/xyz"
  oneshot build examples/honey.json -o public
  oneshot dev product.json
`;

// ---------------------------------------------------------------------------
// config loading & building
// ---------------------------------------------------------------------------
function resolveConfigPath(p) {
  const candidate = path.resolve(p || 'product.json');
  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) return path.join(candidate, 'product.json');
  return candidate;
}

function loadConfig(file) {
  if (!fs.existsSync(file)) throw new Error(`Config not found: ${file}\n  Create one with ${cyan('oneshot new')} or copy an example from examples/.`);
  const text = fs.readFileSync(file, 'utf8');
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`${path.basename(file)} is not valid JSON: ${e.message}\n  Tip: paste it into https://jsonlint.com to find the mistake.`);
  }
}

function printReport(report, { quiet = false } = {}) {
  report.errors.forEach((e) => fail(e));
  if (!quiet) report.warnings.forEach((w) => warn(w));
}

/** Find relative asset paths (images, videos…) anywhere in the config. */
function collectAssets(node, out = new Set()) {
  if (typeof node === 'string') {
    if (isRelativeAsset(node) && /\.(png|jpe?g|gif|webp|avif|svg|ico|mp4|webm|pdf)$/i.test(node.split(/[?#]/)[0])) out.add(node.split(/[?#]/)[0]);
  } else if (Array.isArray(node)) node.forEach((x) => collectAssets(x, out));
  else if (node && typeof node === 'object') Object.values(node).forEach((x) => collectAssets(x, out));
  return out;
}

function buildSite(configFile, outDir, { force = false, quiet = false } = {}) {
  const cfg = loadConfig(configFile);
  const report = validateConfig(cfg);
  printReport(report, { quiet });
  if (!report.valid && !force) throw new Error(`Build stopped: fix the ${report.errors.length} error(s) above (or use --force).`);

  fs.mkdirSync(outDir, { recursive: true });
  const html = renderPage(cfg);
  fs.writeFileSync(path.join(outDir, 'index.html'), html);

  // copy local images next to the page
  const baseDir = path.dirname(configFile);
  let copied = 0;
  for (const rel of collectAssets(cfg)) {
    const src = path.resolve(baseDir, rel);
    const dest = path.resolve(outDir, rel);
    if (!dest.startsWith(path.resolve(outDir) + path.sep)) { warn(`Skipping asset outside the output folder: ${rel}`); continue; }
    if (!fs.existsSync(src)) { warn(`Image not found: ${rel} (looked in ${baseDir})`); continue; }
    if (src === dest) continue;
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    copied += 1;
  }

  // SEO extras
  const url = cfg.seo && cfg.seo.url;
  if (url && /^https?:\/\//.test(url)) {
    fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', url.endsWith('/') ? url : `${url}/`).href}\n`);
    fs.writeFileSync(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url.replace(/&/g, '&amp;')}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url></urlset>\n`);
  }
  return { html, copied, report };
}

// ---------------------------------------------------------------------------
// static server (+ optional live reload)
// ---------------------------------------------------------------------------
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
  '.woff2': 'font/woff2', '.pdf': 'application/pdf',
};

function serve(dir, port, { liveReload = null } = {}) {
  const root = path.resolve(dir);
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (liveReload && urlPath === '/__oneshot_version') {
      res.writeHead(200, { 'content-type': 'text/plain', 'cache-control': 'no-store' });
      res.end(String(liveReload.version));
      return;
    }
    let file = path.resolve(root, `.${urlPath}`);
    if (!file.startsWith(root)) { res.writeHead(403); res.end('Forbidden'); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('Not found'); return; }
    const ext = path.extname(file).toLowerCase();
    let body = fs.readFileSync(file);
    if (liveReload && ext === '.html') {
      body = Buffer.from(body.toString().replace('</body>', `<script>(function(){var v=null;setInterval(function(){fetch('/__oneshot_version').then(function(r){return r.text()}).then(function(t){if(v&&t!==v)location.reload();v=t}).catch(function(){})},800)})()</script></body>`));
    }
    res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  });
  server.listen(port, () => ok(`Serving ${bold(path.relative(process.cwd(), root) || '.')} at ${cyan(`http://localhost:${port}`)}  ${dim('(Ctrl+C to stop)')}`));
  server.on('error', (e) => {
    fail(e.code === 'EADDRINUSE' ? `Port ${port} is busy. Try --port ${Number(port) + 1}` : e.message);
    process.exit(1);
  });
  return server;
}

// ---------------------------------------------------------------------------
// commands
// ---------------------------------------------------------------------------
async function cmdBuild(args) {
  const configFile = resolveConfigPath(args._[1]);
  const outDir = path.resolve(args.out || 'dist');
  const { html, copied } = buildSite(configFile, outDir, { force: Boolean(args.force) });
  ok(`Built ${bold(path.relative(process.cwd(), path.join(outDir, 'index.html')))} ${dim(`(${(Buffer.byteLength(html) / 1024).toFixed(1)} KB${copied ? `, ${copied} asset(s) copied` : ''})`)}`);
  log(dim(`  Preview: oneshot serve ${path.relative(process.cwd(), outDir) || '.'}   ·   Publish: see docs/DEPLOY.md`));
}

async function cmdValidate(args) {
  const configFile = resolveConfigPath(args._[1]);
  const report = validateConfig(loadConfig(configFile));
  printReport(report);
  if (report.valid) ok(`${path.basename(configFile)} is valid${report.warnings.length ? ` ${dim(`(${report.warnings.length} suggestion(s))`)}` : ''}.`);
  process.exitCode = report.valid ? 0 : 1;
}

async function cmdServe(args) {
  serve(args._[1] || 'dist', Number(args.port || 3000));
}

async function cmdDev(args) {
  const configFile = resolveConfigPath(args._[1]);
  const outDir = path.resolve(args.out || 'dist');
  const live = { version: Date.now() };
  const rebuild = () => {
    try {
      buildSite(configFile, outDir, { force: true, quiet: true });
      live.version = Date.now();
      ok(`Rebuilt ${dim(new Date().toLocaleTimeString())}`);
    } catch (e) {
      fail(e.message);
    }
  };
  rebuild();
  let timer;
  fs.watch(path.dirname(configFile), { recursive: false }, () => { clearTimeout(timer); timer = setTimeout(rebuild, 120); });
  serve(outDir, Number(args.port || 3000), { liveReload: live });
  log(dim(`  Watching ${path.relative(process.cwd(), configFile)} — save the file and the browser reloads.`));
}

async function cmdThemes() {
  log(bold('\nThemes (theme.preset)'));
  Object.entries(THEMES).forEach(([k, t]) => log(`  ${cyan(k.padEnd(10))} ${t.label}`));
  log(bold('\nFonts (theme.font)'));
  Object.entries(FONT_PAIRS).forEach(([k, f]) => log(`  ${cyan(k.padEnd(10))} ${f.label}`));
  log(bold('\nCorners (theme.radius)'));
  log(`  ${cyan('sharp')}  ${cyan('soft')}  ${cyan('round')}`);
  log(bold('\nIcons (features, badges, perks — or use any emoji)'));
  log(`  ${ICON_NAMES.join(', ')}\n`);
}

/** Line-based prompter that works both interactively and with piped stdin. */
function createPrompter() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: Boolean(process.stdin.isTTY) });
  const lines = rl[Symbol.asyncIterator]();
  return {
    async question(text) {
      process.stdout.write(text);
      const { value, done } = await lines.next();
      if (!process.stdin.isTTY) process.stdout.write(`${done ? '' : value}\n`);
      return done ? '' : value;
    },
    close: () => rl.close(),
  };
}

function readBrief(args, index = 1) {
  if (args['brief-file']) return fs.readFileSync(path.resolve(args['brief-file']), 'utf8');
  return args._.slice(index).join(' ');
}

async function cmdPrompt(args) {
  process.stdout.write(`${buildPrompt(readBrief(args))}\n`);
}

const FALLBACK_MODELS = new Set(['claude-opus-5-5', 'claude-fable-5-2', 'claude-fable-5-1', 'claude-opus-5', 'claude-sonnet-5-5']);

async function cmdAi(args) {
  let brief = readBrief(args).trim();
  if (!brief) {
    const rl = createPrompter();
    log(bold('Describe your product in a few sentences.'));
    log(dim('Include: what it is, who it is for, price + currency, key benefits, how people buy (checkout link / WhatsApp / cash on delivery), delivery time, return policy and any REAL customer reviews.'));
    brief = (await rl.question('> ')).trim();
    rl.close();
  }
  if (!brief) throw new Error('A product brief is required.');

  let Anthropic;
  try {
    ({ default: Anthropic } = await import('@anthropic-ai/sdk'));
  } catch {
    throw new Error(`The "ai" command needs the Anthropic SDK. Run ${cyan('npm install')} in the project folder first.\n  No API key? Use ${cyan('oneshot prompt')} and paste the prompt into any AI chat instead.`);
  }

  const model = args.model || process.env.ONESHOT_MODEL || 'claude-opus-5-5';
  const noKey = () => new Error(`No Anthropic API credentials found. Set ANTHROPIC_API_KEY (create a key at https://console.anthropic.com),\n  or skip the API: run ${cyan('oneshot prompt')} and paste the prompt into any free AI chat.`);
  let client;
  try {
    client = new Anthropic();
  } catch (e) {
    if (/auth|api ?key|credential/i.test(e.message)) throw noKey();
    throw e;
  }
  const messages = [{ role: 'user', content: `MY PRODUCT BRIEF:\n${brief}\n\nWrite the complete JSON for my landing page.` }];

  const ask = async () => {
    const params = {
      model,
      max_tokens: 64000,
      system: SYSTEM_PROMPT,
      messages,
      output_config: { effort: 'medium' },
    };
    if (FALLBACK_MODELS.has(model)) {
      params.betas = ['server-side-fallback-2026-07-01'];
      params.fallbacks = 'default';
    }
    const stream = client.beta.messages.stream(params);
    const spinner = tty ? setInterval(() => process.stdout.write(dim('.')), 1500) : null;
    try {
      return await stream.finalMessage();
    } finally {
      if (spinner) { clearInterval(spinner); process.stdout.write('\n'); }
    }
  };

  log(`${cyan('✦')} Writing your landing page with ${bold(model)} ${dim('(usually 30–90 seconds)')}`);
  let cfg;
  let report;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    let msg;
    try {
      msg = await ask();
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError || /could not resolve authentication/i.test(e.message)) throw noKey();
      if (e instanceof Anthropic.RateLimitError) throw new Error('Rate limited by the API. Wait a minute and try again.');
      if (e instanceof Anthropic.APIError) throw new Error(`Claude API error${e.status ? ` (${e.status})` : ''}: ${e.message}`);
      throw e;
    }
    if (msg.stop_reason === 'refusal') throw new Error('The model declined this brief. Rephrase the product description and try again.');
    if (msg.stop_reason === 'max_tokens') throw new Error('The answer was cut off. Try a shorter brief.');
    const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    try {
      cfg = extractJson(text);
      report = validateConfig(cfg);
    } catch (e) {
      report = { valid: false, errors: [e.message], warnings: [] };
    }
    if (report.valid) break;
    if (attempt === 2) break;
    warn(`First draft had ${report.errors.length} problem(s) — asking Claude to fix them…`);
    messages.push({ role: 'assistant', content: msg.content });
    messages.push({ role: 'user', content: buildRepairPrompt(report.errors) });
  }
  if (!cfg) throw new Error('Could not get a valid config from the model. Try again or use `oneshot prompt`.');

  const outDir = path.resolve(args.out || slugify(cfg.product && cfg.product.name) || 'my-landing-page');
  fs.mkdirSync(outDir, { recursive: true });
  const configFile = path.join(outDir, 'product.json');
  fs.writeFileSync(configFile, `${JSON.stringify(cfg, null, 2)}\n`);
  ok(`Wrote ${bold(path.relative(process.cwd(), configFile))}`);
  buildSite(configFile, path.join(outDir, 'dist'), { force: true });
  ok(`Built ${bold(path.relative(process.cwd(), path.join(outDir, 'dist', 'index.html')))}`);
  log(`\n${bold('Next:')} review the copy (AI can make mistakes), add real photos, then:\n  ${cyan(`oneshot dev ${path.relative(process.cwd(), configFile)}`)}\n`);
}

async function cmdNew(args) {
  const rl = createPrompter();
  const ask = async (q, def = '') => {
    const answer = (await rl.question(`${cyan('?')} ${bold(q)}${def ? dim(` (${def})`) : ''} `)).trim();
    return answer || def;
  };
  log(`\n${bold('OneShot Landing')} — let's build your product page. ${dim('Press Enter to skip optional questions.')}\n`);
  const a = {};
  a.businessName = await ask('Business name?', 'My Shop');
  a.productName = await ask('Product name?', 'My Product');
  a.pitch = await ask('One-line promise (what does the customer get)?', '');
  a.description = await ask('Describe it in 1-2 sentences:', '');
  a.price = await ask('Price (number only)?', '');
  a.compareAtPrice = await ask('Old / compare-at price (optional)?', '');
  a.currency = (await ask('Currency code?', 'USD')).toUpperCase();
  a.audience = await ask('Who is it for? (e.g. "busy parents")', '');
  a.benefits = await ask('Top 3-6 benefits, separated by ";"', '');
  log(dim('  How do customers buy?  1) checkout link (Stripe, Shopify, Gumroad…)  2) WhatsApp  3) order form / cash on delivery  4) email'));
  const m = await ask('Choose 1-4', '2');
  a.orderMethod = { 1: 'link', 2: 'whatsapp', 3: 'form', 4: 'email' }[m] || 'whatsapp';
  if (a.orderMethod === 'link') a.checkoutUrl = await ask('Checkout / payment link?', '');
  a.whatsapp = await ask('WhatsApp number with country code (e.g. +8801712345678)?', '');
  a.email = await ask('Email?', '');
  a.deliveryNote = await ask('Delivery info (e.g. "Free delivery in 2-3 days")?', '');
  a.guaranteeDays = await ask('Return / money-back days (leave empty if none)?', '');
  a.imageUrl = await ask('Product photo URL or local file path?', '');
  log(dim(`  Themes: ${Object.keys(THEMES).join(', ')}`));
  a.theme = await ask('Theme?', 'fresh');
  rl.close();
  if (!THEMES[a.theme]) a.theme = 'fresh';
  if (!a.guaranteeDays) delete a.guaranteeDays;

  const outDir = path.resolve(args._[1] || args.out || slugify(a.productName) || 'my-landing-page');
  fs.mkdirSync(outDir, { recursive: true });
  if (a.imageUrl && !/^https?:/i.test(a.imageUrl) && fs.existsSync(path.resolve(a.imageUrl))) {
    const name = `assets/${path.basename(a.imageUrl)}`;
    fs.mkdirSync(path.join(outDir, 'assets'), { recursive: true });
    fs.copyFileSync(path.resolve(a.imageUrl), path.join(outDir, name));
    a.imageUrl = name;
  }
  const cfg = createStarterConfig(a);
  const configFile = path.join(outDir, 'product.json');
  if (fs.existsSync(configFile) && !args.force) throw new Error(`${configFile} already exists. Use --force to overwrite.`);
  fs.writeFileSync(configFile, `${JSON.stringify(cfg, null, 2)}\n`);
  ok(`Created ${bold(path.relative(process.cwd(), configFile))}`);
  buildSite(configFile, path.join(outDir, 'dist'), { force: true, quiet: true });
  ok(`Built ${bold(path.relative(process.cwd(), path.join(outDir, 'dist', 'index.html')))}`);
  log(`
${bold('Next steps')}
  1. Live preview:   ${cyan(`oneshot dev ${path.relative(process.cwd(), configFile)}`)}
  2. Polish the copy in product.json (or paste ${cyan('oneshot prompt')} into an AI chat for pro copy)
  3. Publish the dist/ folder — see docs/DEPLOY.md (free on GitHub Pages / Netlify / Cloudflare)
`);
}

// ---------------------------------------------------------------------------
async function main() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];
  if (args.version) { log(VERSION); return; }
  if (!cmd || args.help || cmd === 'help') { log(HELP); return; }
  const commands = { build: cmdBuild, validate: cmdValidate, serve: cmdServe, dev: cmdDev, new: cmdNew, init: cmdNew, ai: cmdAi, prompt: cmdPrompt, themes: cmdThemes };
  const fn = commands[cmd];
  if (!fn) { fail(`Unknown command "${cmd}".`); log(HELP); process.exitCode = 1; return; }
  await fn(args);
}

main().catch((e) => {
  fail(e.message);
  if (process.env.DEBUG) console.error(e);
  process.exitCode = 1;
});

