<div align="center">

# ⚡ OneShot Landing

### One product. One config. One beautiful landing page that sells.

**The free, open-source landing page generator for small business owners.**<br>
Describe your product in plain words, or let any AI chat do it, and get a fast, mobile-first, high-converting page in one shot.

[![CI](https://github.com/farhanhabibfaraz/one-shot-landing-page/actions/workflows/ci.yml/badge.svg)](https://github.com/farhanhabibfaraz/one-shot-landing-page/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-black.svg)](LICENSE)
![Zero runtime dependencies](https://img.shields.io/badge/runtime%20deps-0-brightgreen)
![Node 20+](https://img.shields.io/badge/node-%3E%3D20-339933)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-ff69b4.svg)](CONTRIBUTING.md)

[**🚀 Open the builder**](https://farhanhabibfaraz.github.io/one-shot-landing-page/builder/) ·
[**👀 Live demos**](#-live-demos) ·
[**📖 Docs**](docs/) ·
[**🤖 AI prompt**](prompts/one-shot-prompt.md)

<img src="docs/images/banner-1280x640.png" alt="OneShot Landing, one product, one config, one beautiful landing page that sells" width="820">

</div>

---

## Why OneShot Landing?

Most small businesses sell **one hero product**: a honey jar, a skincare serum, a course, a gadget. They don't need a $39/month website builder. They need **one great page** that:

- loads fast on cheap phones and slow mobile data,
- explains the product clearly and honestly,
- and makes it dead-simple to **order**: by checkout link, **WhatsApp**, or a **cash-on-delivery form**.

OneShot Landing turns a single `product.json` file into exactly that page: one self-contained `index.html` (~50 KB) you own forever and can host free anywhere.

| | |
|---|---|
| 🧠 **One-shot AI prompt** | Paste one prompt into ChatGPT, Claude or Gemini → get a complete page config. Built-in honesty rules: no fake reviews, numbers or guarantees. |
| 🖱️ **No-code builder** | A single offline HTML file. Fill a form or paste the AI answer, pick a theme, download your page. No sign-up, no server. |
| 💬 **WhatsApp + COD orders** | Order buttons and forms that open WhatsApp with the order pre-written, plus live totals, delivery fee and package selection. |
| 💳 **Any checkout** | Stripe Payment Links, Shopify, Gumroad, Lemon Squeezy, PayPal: if it has a link, it works. Or Formspree / Google Sheets for orders. |
| 🎨 **8 themes, any brand** | Fresh, Sunset, Ocean, Blush, Earth, Mono, Midnight, Gold. Override colors and fonts. Contrast is calculated automatically. |
| 🌍 **Any language & currency** | Translate every UI string, format any ISO currency, full right-to-left support (Arabic, Urdu, Hebrew…). |
| 🔎 **SEO & ads ready** | Meta + Open Graph tags, Product & FAQ structured data, sitemap, GA4, Meta Pixel and TikTok Pixel with conversion events. |
| ♿ **Accessible & fast** | Semantic HTML, keyboard friendly, reduced-motion support, lazy images, no framework, no tracking by default. |
| 🛠️ **Developer friendly** | Zero runtime dependencies, JSON Schema autocomplete, CLI with live reload, tests, CI, GitHub Pages deploy. |

## 🧭 Three ways to make a page

### 1. The web builder (no install, no code): for business owners

1. Open the **[builder](https://farhanhabibfaraz.github.io/one-shot-landing-page/builder/)**, or download [`dist/oneshot-builder.html`](dist/oneshot-builder.html) and double-click it (it works offline).
2. Fill in **Quick start** *or* use **AI one-shot** (copy prompt → paste into any AI chat → paste the answer back).
3. Pick a theme in **Design**, then click **⬇ Download page**.
4. Drag the downloaded `index.html` into [Netlify Drop](https://app.netlify.com/drop). Your page is live. 🎉

👉 Step-by-step with pictures: **[docs/GETTING_STARTED.md](docs/GETTING_STARTED.md)**

<img src="docs/images/builder.jpg" alt="The OneShot Landing web builder" width="820">

### 2. The command line: for developers and agencies

```bash
git clone https://github.com/farhanhabibfaraz/one-shot-landing-page.git
cd one-shot-landing-page
npm install
```

```bash
npx oneshot new my-product          # answer ~12 questions → product.json + page
npx oneshot dev my-product          # live preview with auto-reload at http://localhost:3000
npx oneshot build my-product -o public
```

### 3. Fully automatic with Claude: one command

```bash
export ANTHROPIC_API_KEY=sk-ant-...
npx oneshot ai "Handmade lavender soy candles, 40-hour burn, \$24, ships in 2 days, buy at https://buy.stripe.com/abc. Reviews: 'Smells amazing' - Lisa"
```

Claude writes the copy, picks the theme, validates the result (and fixes its own mistakes), then builds the page. No API key? `npx oneshot prompt` prints the same prompt for any free AI chat.

## 👀 Live demos

All demo brands are fictional. Each page is one JSON file in [`examples/`](examples/).

| Example | Theme | How customers order |
|---|---|---|
| [🍯 Wild Forest Honey](https://farhanhabibfaraz.github.io/one-shot-landing-page/examples/honey/) | `earth` | Cash-on-delivery form → WhatsApp, BDT currency, package picker |
| [✨ GLOW Vitamin C Serum](https://farhanhabibfaraz.github.io/one-shot-landing-page/examples/serum/) | `blush` | Stripe Payment Links, countdown offer, reviews |
| [💡 Halo LED Desk Lamp](https://farhanhabibfaraz.github.io/one-shot-landing-page/examples/desk-lamp/) | `ocean` | Checkout link, comparison table, bundles |
| [☕ Sunrise Coffee](https://farhanhabibfaraz.github.io/one-shot-landing-page/examples/coffee/) | `sunset` | Order form → Formspree (email), EUR, subscription |
| [💪 30-Day Home Shred](https://farhanhabibfaraz.github.io/one-shot-landing-page/examples/fitness-program/) | `midnight` | Gumroad link, digital product, dark theme |

<p>
<img src="docs/images/example-serum.jpg" width="49%" alt="Serum example">
<img src="docs/images/example-desk-lamp.jpg" width="49%" alt="Desk lamp example">
</p>

## 🧱 A minimal config

Only `business.name` and `product.name` are required. Everything else is optional. Leave a section out and it simply isn't rendered.

```json
{
  "$schema": "https://raw.githubusercontent.com/farhanhabibfaraz/one-shot-landing-page/main/schema/product.schema.json",
  "business": { "name": "Bee Happy Farm", "whatsapp": "+8801700000000" },
  "product": { "name": "Wild Forest Honey", "price": 850, "compareAtPrice": 1050, "currency": "BDT", "images": ["assets/honey.jpg"] },
  "theme": { "preset": "earth" },
  "hero": {
    "headline": "Real honey. **Straight from the forest.**",
    "bullets": ["100% raw and unheated", "Hand-collected from wild hives", "Pay cash when it arrives"]
  },
  "order": { "action": "whatsapp", "shipping": 60, "paymentNote": "Cash on delivery" },
  "faq": { "items": [{ "q": "How do I pay?", "a": "Cash on delivery." }] }
}
```

Available sections, in default order: `hero` · `trust` · `problem` · `features` · `highlights` · `video` · `gallery` · `steps` · `comparison` · `testimonials` · `pricing` · `guarantee` · `order` · `faq` · `finalCta`.

📘 Full reference: **[docs/CONFIG.md](docs/CONFIG.md)**. The `$schema` line gives you autocomplete and inline errors in VS Code.

## 🚀 Publish for free

| Host | How | Time |
|---|---|---|
| **Netlify Drop** | Drag the folder / `index.html` onto [app.netlify.com/drop](https://app.netlify.com/drop) | 30 sec |
| **GitHub Pages** | Push `product.json`; the included workflow builds and deploys | 5 min |
| **Cloudflare Pages** | Upload the folder, or connect the repo | 5 min |
| **Vercel** | `npx vercel public/` | 2 min |
| Any web host / cPanel | Upload `index.html` (+ `assets/`) via FTP | 5 min |

👉 **[docs/DEPLOY.md](docs/DEPLOY.md)**, including custom domains.

## 📚 Documentation

| Guide | For |
|---|---|
| [Getting started](docs/GETTING_STARTED.md) | Business owners, no code |
| [Writing a page that sells](docs/COPYWRITING.md) | Everyone: the conversion playbook |
| [Receiving orders](docs/ORDERS.md) | WhatsApp, email, Formspree, **Google Sheets** |
| [AI one-shot workflow](docs/AI.md) | Using ChatGPT / Claude / Gemini or the `ai` command |
| [Config reference](docs/CONFIG.md) | Every option, explained |
| [Deploying](docs/DEPLOY.md) | Netlify, GitHub Pages, Cloudflare, Vercel, custom domains |
| [Customizing & architecture](docs/CUSTOMIZING.md) | Developers: themes, translation, API, contributing new sections |
| [FAQ](docs/FAQ.md) | Common questions |

## 🧑‍💻 Use it as a library

```js
import { renderPage, validateConfig } from 'one-shot-landing-page';

const config = JSON.parse(await fs.readFile('product.json', 'utf8'));
const { valid, errors, warnings } = validateConfig(config);
if (valid) await fs.writeFile('index.html', renderPage(config));
```

Perfect for agencies generating pages for many clients, or SaaS tools that want to offer "instant product pages".

## 🗺️ Roadmap

- [ ] More section types (before/after slider, ingredients/specs table, size guide)
- [ ] Multi-product "mini catalog" mode
- [ ] Image optimization in the CLI (WebP/AVIF, responsive `srcset`)
- [ ] More languages for the default UI labels (contributions welcome!)
- [ ] Theme gallery contributed by the community

Have an idea? [Open a feature request](https://github.com/farhanhabibfaraz/one-shot-landing-page/issues/new/choose).

## 🤝 Contributing

Contributions of all sizes are welcome: new themes, translations, sections, docs, bug fixes. Read **[CONTRIBUTING.md](CONTRIBUTING.md)** to get started. The whole project has zero runtime dependencies and runs with plain Node.js, so you can be productive in minutes.

```bash
npm install
npm test               # run the test suite
npm run builder        # build & open the web builder at localhost:3000
npm run preview:site   # build the GitHub Pages site (homepage + builder + demos)
```

## ⚖️ Honest marketing

OneShot Landing is built to help small businesses **sell honestly**. The AI prompt forbids invented reviews, ratings, statistics and guarantees, and the validator warns about placeholder testimonials. Fake reviews are illegal in many countries (e.g. the US FTC rule on fake reviews, the EU's consumer protection directives). Please only publish real customer words.

## 📄 License

[MIT](LICENSE). Free for personal and commercial use, including client work. A credit link is appreciated (it's in the page footer; remove it with `"footer": { "credit": false }`).

<div align="center"><sub>Made with ❤️ for small businesses everywhere. If this helped you, please ⭐ the repo so others can find it.</sub></div>

Created by **Farhan Habib Faraz**, Senior Prompt Engineer, Prompt Team Lead at Powerin AI, Generative AI Trainer.
