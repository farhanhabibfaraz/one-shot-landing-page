# FAQ

### Is it really free?
Yes. MIT license. Use it for your own business or for paying clients. Hosting on Netlify, GitHub Pages or Cloudflare Pages is free too.

### Do I need to code?
No. Use the [web builder](GETTING_STARTED.md). The CLI and JSON are there for developers who want more control.

### Can I sell more than one product?
OneShot Landing is designed for one product per page, which is what converts best for ads and social media. Make one page per product (each in its own folder or site). Bundles and sizes of the same product go in `pricing` or `product.variants`.

### Where are my orders stored?
OneShot Landing doesn't store anything. Orders go where you choose: your checkout provider, WhatsApp, email, Formspree or your Google Sheet. See [ORDERS.md](ORDERS.md).

### Does it take card payments?
Through any payment link (Stripe, Shopify, PayPal, Gumroad, local gateways). Paste the link into `cta.url`. Your page never handles card data, which keeps you safe and compliant.

### Can I use it in my language?
Yes. Write your copy in any language and translate the UI labels (ready-made: Bangla, Spanish, French, Portuguese, Arabic, Hindi). Right-to-left languages are supported. See [CONFIG.md → labels](CONFIG.md#labels-translation).

### Which currencies work?
Any ISO 4217 code: USD, EUR, GBP, BDT, INR, PKR, NGN, KES, GHS, ZAR, AED, SAR, BRL, MXN, IDR, PHP, VND… Formatting follows `seo.locale`.

### My WhatsApp button doesn't work.
Use the full international number with country code, e.g. `+8801712345678` (Bangladesh), `+919876543210` (India), `+2348012345678` (Nigeria). Don't add a leading 0 after the country code.

### My images don't show after publishing.
If you used local paths like `assets/photo.jpg`, upload the `assets/` folder next to `index.html`. Or upload the photo in the web builder (it embeds the image into the page), or use a full `https://` image URL.

### How do I change the page after publishing?
Builder: **Import JSON** → edit → **Download page** → upload again. CLI: edit `product.json` → `oneshot build` → upload `dist/`. With the GitHub Actions setup, just commit the change.

### Is it good for SEO?
Yes: semantic HTML, fast loading, meta and Open Graph tags, canonical URL, Product and FAQ structured data, `sitemap.xml` and `robots.txt` (CLI). Content is what ranks, so write useful, specific copy and get links from your social profiles.

### Is it GDPR friendly?
By default the page sets no cookies and loads no trackers (only Google Fonts; choose `"font": "system"` to avoid even that). If you add analytics pixels, check whether you need a cookie notice in your country.

### Can I add a chat widget, Hotjar, or other scripts?
Yes, paste the snippet into `headHtml` or `bodyHtml`. Only use code from providers you trust.

### Can AI write fake reviews for me?
No, and you shouldn't. Fake reviews are illegal in many countries and destroy trust. The prompt is designed to refuse inventing them. Ask your real customers instead. It's easier than you think (see [COPYWRITING.md](COPYWRITING.md#ask-for-reviews-the-right-way)).

### Can I remove the "Built with OneShot Landing" credit?
Yes: `"footer": { "credit": false }`. Keeping it helps other small businesses find the project. Thank you if you do!

### I found a bug / have an idea.
Please [open an issue](https://github.com/farhanhabibfaraz/one-shot-landing-page/issues/new/choose). Pull requests are welcome: see [CONTRIBUTING.md](../CONTRIBUTING.md).
