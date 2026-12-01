# Config reference (`product.json`)

One JSON file describes one product page. Only **`business.name`** and **`product.name`** are required. Every other section is optional: leave it out and it isn't rendered.

Add this line at the top for autocomplete and inline errors in VS Code and most editors:

```json
"$schema": "https://raw.githubusercontent.com/farhanhabibfaraz/one-shot-landing-page/main/schema/product.schema.json"
```

Text fields accept `**bold**`, `*italic*` and line breaks (`\n`). Everything else is HTML-escaped, so it is safe to paste anything.

Check your file at any time with:

```bash
npx oneshot validate product.json
```

---

## Contents

[business](#business) · [product](#product) · [theme](#theme) · [seo](#seo) · [cta](#cta) · [announcement](#announcement) · [hero](#hero) · [trust](#trust) · [problem](#problem) · [features](#features) · [highlights](#highlights) · [video](#video) · [gallery](#gallery) · [steps](#steps) · [comparison](#comparison) · [testimonials](#testimonials) · [pricing](#pricing) · [guarantee](#guarantee) · [order](#order) · [faq](#faq) · [finalCta](#finalcta) · [footer](#footer) · [analytics](#analytics) · [labels](#labels-translation) · [page options](#page-options) · [icons](#icons)

Most list sections share these optional heading keys: `eyebrow` (small label above), `title`, `subtitle`.

---

## business

| Key | Type | Description |
|---|---|---|
| `name` | string, **required** | Business or brand name. Shown in header and footer. |
| `logo` | URL / path | Logo image (displayed 36 px high). Without it, a colored monogram is generated. |
| `whatsapp` | string | Full international number: `"+8801712345678"`, `"+15551234567"`. Enables WhatsApp buttons and the floating chat button. |
| `phone`, `email`, `address` | string | Shown in the footer. |
| `tagline` | string | Footer line. |
| `legalName` | string | Used in the copyright line. |
| `socials` | object | `facebook`, `instagram`, `tiktok`, `youtube`, `x`, `linkedin`, `pinterest`, `threads`, `website` → URLs. |

## product

| Key | Type | Description |
|---|---|---|
| `name` | string, **required** | Product name. |
| `tagline` | string | Short promise. Used as headline if `hero.headline` is empty. |
| `description` | string | 1–2 sentences. Used for Google and as hero text fallback. |
| `price` | number | `24`, `24.99`, `850`. |
| `compareAtPrice` | number | The old price. When higher than `price`, shows a crossed-out price and "Save X%". Only use a price you really charged. |
| `currency` | string | ISO code: `USD`, `EUR`, `GBP`, `BDT`, `INR`, `PKR`, `NGN`, `KES`, `AED`, `BRL`, `IDR`… |
| `images` | array | Photo URLs or paths relative to `product.json`. The first one is the hero image. Objects `{ "src": "...", "alt": "..." }` are also accepted. |
| `variants` | array | e.g. `["Small", "Large"]`. Adds a select to the order form. |
| `variantLabel` | string | Label for that select, e.g. `"Size"`. |
| `rating` | object | `{ "value": 4.8, "count": 312 }`: **real** rating from your shop/marketplace. Also added to Google structured data. |
| `stockNote` | string | Honest scarcity, e.g. `"Only 40 jars this season"`. |
| `brand`, `sku`, `availability` | string | For Google structured data. `availability`: `InStock`, `OutOfStock`, `PreOrder`, `BackOrder`, `LimitedAvailability`, `OnlineOnly`, `SoldOut`. |

## theme

| Key | Values | Notes |
|---|---|---|
| `preset` | `fresh` · `sunset` · `ocean` · `blush` · `earth` · `mono` · `midnight` · `gold` | Full color palette. `midnight` and `gold` are dark themes. |
| `font` | `inter` · `jakarta` · `fraunces` · `playfair` · `dmserif` · `grotesk` · `outfit` · `system` | Google Font pairs. `system` = no web font (fastest). |
| `radius` | `sharp` · `soft` · `round` | Corner style. `round` gives pill buttons. |
| `primary`, `accent` | hex `"#16a34a"` | Brand colors. Button text color (black/white) is chosen automatically for contrast. |
| `background`, `text` | hex | Override page background / text color. |

Run `npx oneshot themes` to list everything.

## seo

| Key | Description |
|---|---|
| `title` | Browser tab and Google title. Keep it under 60 characters. Default: `Product — Tagline \| Business`. |
| `description` | Google and social preview text, under 155 characters. |
| `url` | Final public address, e.g. `https://myshop.com/honey/`. Needed for social share images, canonical URL and `sitemap.xml`. |
| `image` | Social share image (1200×630 recommended). Defaults to the hero image. |
| `favicon` / `faviconEmoji` | Custom icon URL, or an emoji like `"🍯"`. Default: a colored monogram. |
| `lang` | Page language: `en`, `bn`, `es`, `fr`, `ar`… |
| `dir` | `ltr` / `rtl`. Set automatically for Arabic, Hebrew, Persian, Urdu… |
| `locale` | Number and currency formatting: `en-US`, `en-IN`, `de-DE`, `bn-BD`… |

## cta

The main call-to-action used in the header, hero, sticky mobile bar and final band.

| Key | Description |
|---|---|
| `type` | `link` (checkout URL) · `whatsapp` · `form` (scrolls to the order form) · `email` · `phone` · `messenger` · `none`. If omitted: `form` when an `order` section exists, else `link` when `url` is set, else `whatsapp`, else `email`. |
| `text` | Button text. 2–4 words: "Order now", "Get yours", "Start today". |
| `url` | Checkout link for `link` / `messenger`. |
| `message` | Pre-filled WhatsApp message. |
| `secondaryText` / `secondaryUrl` | Second hero button (default "See how it works" → `#features`). Use `""` to hide. |

## announcement

```json
"announcement": { "text": "🎉 Launch week: 20% off", "countdownTo": "2026-12-31T23:59:00+06:00", "url": "#pricing" }
```

The countdown hides itself after the deadline. Use **real** deadlines only.

## hero

| Key | Description |
|---|---|
| `eyebrow`, `eyebrowIcon` | Small pill above the headline. |
| `headline` | The most important sentence on the page. Under 10 words. Use `**bold**` for emphasis. |
| `subheadline` | 1–2 sentences. |
| `bullets` | 3 short benefits with check marks. |
| `note` | Micro-copy under the buttons: "Free delivery · 30-day returns". |
| `image`, `imageAlt` | Hero image (defaults to `product.images[0]`). Square images work best. |
| `emoji` | Without an image, an illustrated placeholder with this emoji is shown. |
| `chip`, `chipIcon` | Floating label on the image ("Handmade"). |
| `showPrice` | `false` hides the price block. |

## trust

```json
"trust": {
  "badges": [{ "icon": "truck", "text": "Free delivery" }, { "icon": "cash", "text": "Cash on delivery" }],
  "stats":  [{ "value": "12,000+", "label": "jars sold" }],
  "logosTitle": "As featured in",
  "logos": [{ "name": "Daily Star" }, { "name": "Vogue", "src": "assets/vogue.svg" }]
}
```

## problem

```json
"problem": { "title": "Sound familiar?", "points": ["Pain 1", "Pain 2", "Pain 3"], "solution": "There's a better way." }
```

## features

```json
"features": { "title": "Why you'll love it", "items": [{ "icon": "leaf", "title": "100% natural", "text": "Benefit explained." }] }
```

3–6 items look best. See [icons](#icons).

## highlights

Alternating image/text rows for deeper explanations.

```json
"highlights": { "items": [{ "eyebrow": "Origin", "title": "Grown at 2,000 m", "text": "…", "bullets": ["…"], "image": "assets/farm.jpg" }] }
```

Without `image`, a colored tile with `icon` is shown.

## video

```json
"video": { "title": "See it in action", "youtube": "https://youtu.be/VIDEO_ID" }
```

YouTube videos are "lite-loaded": only a thumbnail loads until the visitor clicks play (much faster). You can also use `"src": "video.mp4"` and `"poster"`.

## gallery

```json
"gallery": { "images": ["assets/1.jpg", { "src": "assets/2.jpg", "alt": "Jar on a breakfast table" }] }
```

Click to zoom (lightbox).

## steps

```json
"steps": { "title": "How it works", "items": [{ "title": "Order", "text": "…" }, { "title": "We ship", "text": "…" }, { "title": "Enjoy", "text": "…" }] }
```

## comparison

```json
"comparison": {
  "columns": ["Us", "Supermarket honey"],
  "rows": [{ "label": "Raw & unheated", "values": [true, false] }, { "label": "Origin", "values": ["Wild forest", "Unknown"] }]
}
```

`true` / `false` render as ✓ / ✗; strings render as text. The first column is highlighted.

## testimonials

```json
"testimonials": { "items": [{ "quote": "Best honey I've had.", "name": "Rahim A.", "role": "Dhaka", "rating": 5, "verified": true, "avatar": "assets/rahim.jpg" }] }
```

**Only real reviews.** Ask customers for permission, and use first name + initial.

## pricing

```json
"pricing": {
  "title": "Choose your jar",
  "plans": [
    { "name": "500 g", "price": 850, "compareAtPrice": 1050, "features": ["…"] },
    { "name": "1 kg", "price": 1600, "highlight": true, "badge": "Best value", "features": ["…"], "url": "https://buy.stripe.com/…" }
  ],
  "note": "All prices include VAT."
}
```

- `highlight: true` adds a border and "Most popular" ribbon (customize with `badge`).
- `url`: per-plan checkout link. Without it, the button goes to the order form (and pre-selects the plan) or to the main CTA.
- `period`: e.g. `"month"` for subscriptions. `cta`: custom button text.

## guarantee

```json
"guarantee": { "title": "30-day money-back guarantee", "text": "Your real policy here.", "signature": "Maya, founder" }
```

## order

The order form, ideal for **cash on delivery** and WhatsApp businesses. It shows a summary with live subtotal, delivery fee and total.

| Key | Description |
|---|---|
| `action` | `whatsapp` (opens WhatsApp with the full order), `email` (opens the visitor's mail app), `endpoint` (POSTs to a form service: no app needed, works best). Default: `endpoint` if set, else `whatsapp` if `business.whatsapp`, else `email`. |
| `endpoint` | Form backend URL: Formspree, Getform, Basin, FormSubmit, or your [Google Sheet](ORDERS.md#google-sheets). |
| `fields` | Any of `name`, `phone`, `email`, `address`, `city`, `quantity`, `variant`, `plan`, `note`, or custom objects (below). Default: `["name", "phone", "address", "quantity", "note"]`. `plan` is added automatically when `pricing` exists and `variant` when `product.variants` exists. |
| `shipping` | Delivery fee added to the total (`0` / omitted = "Free"). |
| `shippingLabel` | Default "Delivery". |
| `paymentNote` | e.g. "Cash on delivery: pay when you receive it." |
| `perks` | `[{ "icon": "truck", "text": "Delivery in 2–4 days" }]` |
| `submitText`, `successMessage`, `disclaimer` | Custom texts. |
| `redirect` | Thank-you page URL after a successful `endpoint` submission. |
| `whatsapp`, `email` | Send orders to a different number/address than `business`. |

Custom field:

```json
{ "name": "district", "label": "District", "type": "select", "options": ["Dhaka", "Chattogram", "Khulna"], "required": true }
```

`type`: `text`, `tel`, `email`, `textarea`, `select`, `number`, `date`, `url`.

Spam protection: a hidden honeypot field (`_gotcha`, understood by Formspree) is included automatically.

👉 Setup guides for each method: [ORDERS.md](ORDERS.md)

## faq

```json
"faq": { "items": [{ "q": "How long is delivery?", "a": "2–4 days." }] }
```

Also added to Google as FAQ structured data.

## finalCta

```json
"finalCta": { "headline": "Ready to taste real honey?", "subheadline": "Order today.", "buttonText": "Order now", "note": "Cash on delivery" }
```

## footer

```json
"footer": { "text": "A family farm since 1998.", "links": [{ "text": "Privacy", "url": "/privacy" }], "credit": false }
```

## analytics

Off by default (no tracking, no cookies). Add any of:

```json
"analytics": { "ga4": "G-XXXXXXXXXX", "metaPixel": "123456789012345", "tiktokPixel": "C1234567890ABCDEFGHI", "plausible": "myshop.com" }
```

Built-in events:

| Event | When |
|---|---|
| `cta_click` (with `location`) | Any order button is clicked |
| `order_submit` (with `value`, `currency`) | The order form is submitted |
| Meta Pixel `ViewContent`, `Lead` | Page view / order form |
| `video_play` | Video started |

> If you add tracking, you may need a cookie notice depending on your country (e.g. GDPR in the EU/UK).

## labels (translation)

Every piece of UI text can be replaced, so you can build pages in **any language**:

```json
"seo": { "lang": "es", "locale": "es-ES" },
"labels": {
  "orderNow": "Comprar ahora",
  "faqTitle": "Preguntas frecuentes",
  "total": "Total",
  "submit": "Confirmar pedido"
}
```

See `DEFAULT_LABELS` in [`src/render.js`](../src/render.js) for the full list (about 60 strings). Ready-made translations live in [`docs/translations/`](translations/). PRs adding languages are very welcome!

## Page options

| Key | Description |
|---|---|
| `sections` | Array of section names, in the order you want. Omit to use the default order. |
| `stickyBar` | `false` disables the sticky buy bar on mobile. |
| `floatingWhatsapp` | `false` hides the floating WhatsApp chat button. |
| `headHtml` / `bodyHtml` | Raw HTML injected into `<head>` / before `</body>` (chat widgets, extra tracking). **Only paste code you trust.** |

## Icons

Use any of these names in `icon` fields, **or any emoji**:

`check` `x` `arrow` `truck` `shield` `leaf` `star` `heart` `clock` `gift` `bolt` `sparkle` `award` `lock` `refresh` `chat` `phone` `globe` `box` `smile` `drop` `sun` `moon` `hand` `tag` `users` `target` `coffee` `battery` `wifi` `flame` `play` `card` `cash` `map` `mail`

## Images

- Use **URLs** (`https://…`) or **paths relative to `product.json`** (`assets/photo.jpg`). The CLI copies local images into the output folder.
- The web builder embeds uploaded photos directly into the page (resized to 1400 px). For many or big photos, hosted URLs are faster.
- Recommended: square (1:1) hero photo, at least 1000×1000 px, under 300 KB. Compress for free at [squoosh.app](https://squoosh.app).
