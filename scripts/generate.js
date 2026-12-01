// Generates files that must stay in sync with the source code:
//   schema/product.schema.json  (editor autocomplete + validation)
//   prompts/one-shot-prompt.md   (the copy-paste AI prompt)
// Run: npm run generate
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES, FONT_PAIRS, RADII } from '../src/themes.js';
import { ICON_NAMES } from '../src/icons.js';
import { DEFAULT_SECTION_ORDER, DEFAULT_LABELS } from '../src/render.js';
import { buildPrompt } from '../src/prompt.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const str = (description, extra = {}) => ({ type: 'string', description, ...extra });
const num = (description) => ({ type: ['number', 'string'], description });
const url = (description) => ({ type: 'string', description });
const arr = (items, description) => ({ type: 'array', items, description });
const obj = (properties, description, required) => ({ type: 'object', description, properties, ...(required ? { required } : {}), additionalProperties: true });
const iconRef = { type: 'string', description: `Icon name (${ICON_NAMES.join(', ')}) or any emoji.`, examples: ICON_NAMES };
const head = { eyebrow: str('Small label above the title.'), title: str('Section title. **bold** allowed.'), subtitle: str('Text under the title.') };

const schema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  $id: 'https://raw.githubusercontent.com/farhanhabibfaraz/one-shot-landing-page/main/schema/product.schema.json',
  title: 'OneShot Landing product config',
  description: 'Describes ONE product and how to sell it. Every section except business and product is optional.',
  type: 'object',
  required: ['business', 'product'],
  properties: {
    $schema: { type: 'string' },
    business: obj({
      name: str('Your business / brand name.'),
      legalName: str('Shown in the copyright line, if different.'),
      logo: url('Logo image URL or relative path (height ~36px).'),
      tagline: str('Short line shown in the footer.'),
      whatsapp: str('Full international number with country code, e.g. "+8801712345678".'),
      phone: str('Phone number as you want it shown.'),
      email: str('Contact email.'),
      address: str('City / address shown in the footer.'),
      socials: obj(Object.fromEntries(['facebook', 'instagram', 'tiktok', 'youtube', 'x', 'linkedin', 'pinterest', 'threads', 'website'].map((k) => [k, url(`${k} URL`)])), 'Social profile URLs.'),
    }, 'Who is selling.', ['name']),
    product: obj({
      name: str('Product name.'),
      tagline: str('Short promise; used as the headline if hero.headline is empty.'),
      description: str('1-2 sentences. Used for SEO and as hero subheadline fallback.'),
      price: num('Price as a number, e.g. 24 or 24.99.'),
      compareAtPrice: num('Old price; shows a "Save X%" badge when higher than price.'),
      currency: str('ISO currency code: USD, EUR, GBP, BDT, INR, PKR, NGN, KES, AED, BRL…', { pattern: '^[A-Za-z]{3}$' }),
      images: arr({ anyOf: [{ type: 'string' }, obj({ src: url('Image URL'), alt: str('Alt text') })] }, 'Product photos. The first one is used in the hero.'),
      brand: str('Brand for Google structured data (defaults to business.name).'),
      sku: str('Stock keeping unit.'),
      availability: str('Schema.org availability.', { enum: ['InStock', 'OutOfStock', 'PreOrder', 'BackOrder', 'LimitedAvailability', 'OnlineOnly', 'SoldOut'] }),
      variants: arr({ type: 'string' }, 'Options shown as a select in the order form, e.g. sizes or colors.'),
      variantLabel: str('Label for the variant select, e.g. "Size".'),
      rating: obj({ value: { type: 'number', minimum: 0, maximum: 5 }, count: { type: 'number' } }, 'REAL average rating. Never invent this.'),
      stockNote: str('Honest scarcity note, e.g. "Only 40 jars this season".'),
    }, 'What you sell.', ['name']),
    theme: obj({
      preset: { type: 'string', enum: Object.keys(THEMES), description: 'Color theme.' },
      font: { type: 'string', enum: Object.keys(FONT_PAIRS), description: 'Font pair.' },
      radius: { type: 'string', enum: Object.keys(RADII), description: 'Corner style.' },
      primary: str('Brand color (hex).', { pattern: '^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$' }),
      accent: str('Accent color (hex).', { pattern: '^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$' }),
      background: str('Page background (hex).', { pattern: '^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$' }),
      text: str('Text color (hex).', { pattern: '^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$' }),
    }, 'Look & feel.'),
    seo: obj({
      title: str('Browser tab & Google title (<= 60 chars).'),
      description: str('Google & social description (<= 155 chars).'),
      url: url('Final public URL of the page (needed for social share images & sitemap).'),
      image: url('Social share image (1200×630 recommended).'),
      favicon: url('Favicon URL.'),
      faviconEmoji: str('Use an emoji as favicon, e.g. "🍯".'),
      lang: str('Language code, e.g. "en", "bn", "es", "ar".'),
      dir: { type: 'string', enum: ['ltr', 'rtl'] },
      locale: str('Number/currency formatting locale, e.g. "en-US", "en-IN", "de-DE".'),
    }, 'Search engines & social sharing.'),
    cta: obj({
      type: { type: 'string', enum: ['link', 'whatsapp', 'form', 'phone', 'email', 'messenger', 'none'], description: 'Where the main button goes.' },
      text: str('Button text (2-4 words).'),
      url: url('Checkout / payment link for type "link".'),
      message: str('Pre-filled WhatsApp message.'),
      whatsapp: str('Override business.whatsapp.'),
      email: str('Override business.email.'),
      phone: str('Override business.phone.'),
      secondaryText: str('Second hero button text ("" to hide).'),
      secondaryUrl: url('Second hero button link (default #features).'),
    }, 'Main call to action.'),
    announcement: obj({ text: str('Top bar text.'), url: url('Optional link.'), countdownTo: str('REAL deadline, ISO date e.g. "2026-12-31T23:59:00+06:00".') }, 'Top announcement bar.'),
    hero: obj({
      eyebrow: str('Pill above the headline.'), eyebrowIcon: iconRef,
      headline: str('Main headline (<= 10 words). **bold** allowed.'),
      subheadline: str('1-2 sentences under the headline.'),
      bullets: arr({ type: 'string' }, '3 short benefits with check marks.'),
      note: str('Micro-copy under the buttons, e.g. "Free delivery · 30-day returns".'),
      image: url('Hero image (falls back to product.images[0]).'), imageAlt: str('Alt text.'),
      emoji: str('Emoji used for the illustrated placeholder when there is no image.'),
      chip: str('Floating label on the image.'), chipIcon: iconRef,
      showPrice: { type: 'boolean', description: 'Set false to hide the price in the hero.' },
    }, 'First screen.'),
    trust: obj({
      badges: arr(obj({ icon: iconRef, text: str('Badge text') }), 'Short trust badges.'),
      stats: arr(obj({ value: str('e.g. "12,000+"'), label: str('e.g. "happy customers"') }), 'REAL numbers only.'),
      logosTitle: str('e.g. "As seen in"'),
      logos: arr({ anyOf: [{ type: 'string' }, obj({ name: str('Name'), src: url('Logo image') })] }, 'Press / partner logos.'),
    }, 'Trust strip under the hero.'),
    problem: obj({ ...head, points: arr({ type: 'string' }, 'Pain points in the customer\'s words.'), solution: str('Transition sentence.') }, 'Problem / agitation.'),
    features: obj({ ...head, items: arr(obj({ icon: iconRef, title: str('Title'), text: str('Text') }, '', ['title']), '3-6 benefits.') }, 'Benefits grid.'),
    highlights: obj({ ...head, items: arr(obj({ eyebrow: str(''), title: str('Title'), text: str('Text'), bullets: arr({ type: 'string' }, ''), image: url('Image'), imageAlt: str(''), icon: iconRef }, '', ['title']), 'Alternating image/text rows.') }, 'Deep-dive rows.'),
    video: obj({ ...head, youtube: str('YouTube URL or id.'), src: url('.mp4 URL'), poster: url('Poster image') }, 'Video section (lazy-loaded).'),
    gallery: obj({ ...head, images: arr({ anyOf: [{ type: 'string' }, obj({ src: url(''), alt: str('') })] }, 'Photos (click to zoom).') }, 'Photo gallery.'),
    steps: obj({ ...head, items: arr(obj({ title: str(''), text: str('') }, '', ['title']), 'Usually 3 steps.') }, 'How it works.'),
    comparison: obj({ ...head, columns: arr({ type: 'string' }, '[you, them]'), rows: arr(obj({ label: str(''), values: arr({ type: ['boolean', 'string'] }, 'true/false or text per column') }, '', ['label']), '') }, 'Comparison table.'),
    testimonials: obj({ ...head, items: arr(obj({ quote: str('REAL customer words.'), name: str(''), role: str('e.g. "Dhaka" or "Dry skin"'), avatar: url(''), rating: { type: 'number', minimum: 1, maximum: 5 }, verified: { type: 'boolean' } }, '', ['quote', 'name']), '') }, 'Reviews. Only publish real ones.'),
    pricing: obj({ ...head, note: str('Small note under the plans.'), plans: arr(obj({ name: str(''), description: str(''), price: num(''), compareAtPrice: num(''), period: str('e.g. "month"'), features: arr({ type: 'string' }, ''), highlight: { type: 'boolean' }, badge: str(''), cta: str('Button text'), url: url('Own checkout link for this plan') }, '', ['name', 'price']), '') }, 'Packages / bundles.'),
    guarantee: obj({ title: str(''), text: str('Your REAL policy.'), signature: str(''), icon: iconRef }, 'Guarantee box.'),
    order: obj({
      ...head,
      action: { type: 'string', enum: ['whatsapp', 'endpoint', 'email'], description: 'Where orders are sent.' },
      endpoint: url('Form backend URL (Formspree, Getform, Basin, Google Apps Script…).'),
      whatsapp: str('Override business.whatsapp for orders.'),
      email: str('Override business.email for orders.'),
      fields: arr({ anyOf: [{ type: 'string', enum: ['name', 'phone', 'email', 'address', 'city', 'quantity', 'variant', 'plan', 'note'] }, obj({ name: str(''), label: str(''), type: { type: 'string', enum: ['text', 'tel', 'email', 'textarea', 'select', 'number', 'date', 'url'] }, required: { type: 'boolean' }, options: arr({ type: 'string' }, ''), placeholder: str('') }, '', ['name'])] }, 'Form fields.'),
      shipping: num('Delivery fee (0 = free).'), shippingLabel: str(''),
      paymentNote: str('e.g. "Cash on delivery".'),
      perks: arr({ anyOf: [{ type: 'string' }, obj({ icon: iconRef, text: str('') })] }, ''),
      submitText: str(''), successMessage: str(''), redirect: url('Thank-you page URL.'), disclaimer: str(''),
    }, 'Order form (great for cash on delivery).'),
    faq: obj({ ...head, items: arr(obj({ q: str('Question'), a: str('Answer') }, '', ['q', 'a']), '') }, 'Frequently asked questions.'),
    finalCta: obj({ headline: str(''), subheadline: str(''), buttonText: str(''), note: str('') }, 'Closing call to action band.'),
    footer: obj({ text: str(''), links: arr(obj({ text: str(''), url: url('') }), ''), credit: { type: 'boolean', description: 'false hides the "Built with" credit.' } }, 'Footer.'),
    analytics: obj({ ga4: str('Google Analytics 4 id, "G-XXXXXXX".'), metaPixel: str('Meta (Facebook) Pixel id.'), tiktokPixel: str('TikTok Pixel id.'), plausible: str('Domain for Plausible.') }, 'Tracking (off by default).'),
    labels: obj(Object.fromEntries(Object.entries(DEFAULT_LABELS).map(([k, v]) => [k, str(`Default: "${v}"`)])), 'Translate any UI text.'),
    sections: arr({ type: 'string', enum: DEFAULT_SECTION_ORDER }, 'Which sections to show, in order.'),
    stickyBar: { type: 'boolean', description: 'Mobile sticky buy bar (default true).' },
    floatingWhatsapp: { type: 'boolean', description: 'Floating WhatsApp chat button (default true when business.whatsapp is set).' },
    headHtml: str('Raw HTML added to <head> (trusted, your own code only).'),
    bodyHtml: str('Raw HTML added before </body> (trusted, your own code only).'),
  },
  additionalProperties: false,
};

fs.writeFileSync(path.join(ROOT, 'schema', 'product.schema.json'), `${JSON.stringify(schema, null, 2)}\n`);
console.log('✔ schema/product.schema.json');

const promptDoc = `# The one-shot prompt

> Auto-generated from \`src/prompt.js\` by \`npm run generate\`. Do not edit by hand.

**How to use:** copy everything inside the box below into ChatGPT, Claude, Gemini or any AI chat.
Replace the brief placeholder with your product details (see [brief-template.md](brief-template.md)).
Copy the JSON the AI gives back into the **AI one-shot** tab of the builder, or save it as \`product.json\` and run \`oneshot build\`.

\`\`\`\`text
${buildPrompt('')}
\`\`\`\`
`;
fs.writeFileSync(path.join(ROOT, 'prompts', 'one-shot-prompt.md'), promptDoc);
console.log('✔ prompts/one-shot-prompt.md');
