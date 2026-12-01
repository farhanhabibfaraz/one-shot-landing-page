import {
  esc, rich, safeUrl, formatMoney, percentOff, toNumber, whatsappLink, digitsOnly,
  youtubeId, initials, asArray, isPlainObject, mixColors, rgba,
} from './utils.js';
import { resolveTheme, googleFontsHref } from './themes.js';
import { icon } from './icons.js';

export const VERSION = '1.0.0';

/** Every visible UI string. Override any of them with `labels` in product.json (great for translations). */
export const DEFAULT_LABELS = {
  orderNow: 'Order now',
  learnMore: 'See how it works',
  problemTitle: 'Sound familiar?',
  featuresTitle: 'Why you will love it',
  highlightsTitle: 'The details that matter',
  videoTitle: 'See it in action',
  galleryTitle: 'Take a closer look',
  stepsTitle: 'How it works',
  comparisonTitle: 'How we compare',
  testimonialsTitle: 'What customers say',
  pricingTitle: 'Choose your package',
  guaranteeTitle: 'Our promise to you',
  orderTitle: 'Place your order',
  faqTitle: 'Frequently asked questions',
  save: 'Save',
  off: 'off',
  subtotal: 'Subtotal',
  shipping: 'Delivery',
  total: 'Total',
  free: 'Free',
  submit: 'Confirm order',
  submitWhatsapp: 'Send order on WhatsApp',
  sending: 'Sending…',
  orderSuccess: 'Thank you! We have received your order and will contact you shortly to confirm.',
  orderError: 'Something went wrong. Please try again or contact us directly.',
  chatWhatsapp: 'Chat with us on WhatsApp',
  endsIn: 'Ends in',
  days: 'd',
  hours: 'h',
  minutes: 'm',
  seconds: 's',
  mostPopular: 'Most popular',
  verified: 'Verified buyer',
  reviews: 'reviews',
  quantity: 'Quantity',
  name: 'Full name',
  phone: 'Phone number',
  email: 'Email',
  address: 'Delivery address',
  city: 'City',
  note: 'Notes (optional)',
  variant: 'Option',
  plan: 'Package',
  close: 'Close',
  playVideo: 'Play video',
  us: 'Us',
  others: 'Others',
  rights: 'All rights reserved.',
  navFeatures: 'Features',
  navReviews: 'Reviews',
  navPricing: 'Pricing',
  navFaq: 'FAQ',
  newOrder: 'New order',
  requiredField: 'Please fill in',
};

export const DEFAULT_SECTION_ORDER = [
  'hero', 'trust', 'problem', 'features', 'highlights', 'video', 'gallery', 'steps',
  'comparison', 'testimonials', 'pricing', 'guarantee', 'order', 'faq', 'finalCta',
];

const RTL_LANGS = ['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv'];

// ---------------------------------------------------------------------------
// Config normalisation
// ---------------------------------------------------------------------------

/** Fill in defaults so every renderer function can rely on the shape. */
export function normalizeConfig(input) {
  const raw = isPlainObject(input) ? input : {};
  const business = isPlainObject(raw.business) ? raw.business : {};
  const product = isPlainObject(raw.product) ? raw.product : {};
  const seo = isPlainObject(raw.seo) ? raw.seo : {};
  const lang = seo.lang || 'en';
  return {
    ...raw,
    business: { name: 'My Business', ...business },
    product: {
      name: 'My Product',
      currency: 'USD',
      availability: 'InStock',
      ...product,
      currency: String(product.currency || 'USD').toUpperCase(),
      images: asArray(product.images),
      variants: asArray(product.variants),
    },
    seo: {
      ...seo,
      lang,
      dir: seo.dir || (RTL_LANGS.includes(String(lang).slice(0, 2)) ? 'rtl' : 'ltr'),
      locale: seo.locale || raw.locale || 'en-US',
    },
    cta: isPlainObject(raw.cta) ? raw.cta : {},
    theme: isPlainObject(raw.theme) ? raw.theme : {},
    labels: { ...DEFAULT_LABELS, ...(isPlainObject(raw.labels) ? raw.labels : {}) },
    sections: Array.isArray(raw.sections) && raw.sections.length ? raw.sections : DEFAULT_SECTION_ORDER,
  };
}

/** Work out where the main call-to-action goes. */
export function resolveCta(c) {
  const cta = c.cta || {};
  const b = c.business || {};
  const L = c.labels || DEFAULT_LABELS;
  let type = cta.type;
  if (!type) {
    if (isPlainObject(c.order)) type = 'form';
    else if (cta.url) type = 'link';
    else if (b.whatsapp) type = 'whatsapp';
    else if (b.email) type = 'email';
    else type = 'none';
  }
  const message = cta.message || `Hi ${b.name || ''}! I would like to order ${c.product?.name || 'your product'}.`;
  let href = '';
  switch (type) {
    case 'link':
    case 'messenger':
      href = safeUrl(cta.url);
      break;
    case 'whatsapp':
      href = whatsappLink(cta.whatsapp || b.whatsapp, message);
      break;
    case 'form':
      href = '#order';
      break;
    case 'phone': {
      const tel = String(cta.phone || b.phone || '').replace(/[^\d+]/g, '');
      href = tel ? `tel:${tel}` : '';
      break;
    }
    case 'email': {
      const mail = cta.email || b.email;
      href = mail ? `mailto:${mail}?subject=${encodeURIComponent(`Order: ${c.product?.name || ''}`)}` : '';
      break;
    }
    default:
      href = '';
  }
  if (!href) href = isPlainObject(c.order) ? '#order' : '#top';
  return {
    type,
    href,
    text: cta.text || (type === 'whatsapp' ? L.orderNow : L.orderNow),
    external: /^https?:/i.test(href),
    secondaryText: cta.secondaryText === '' ? '' : cta.secondaryText || L.learnMore,
    secondaryHref: safeUrl(cta.secondaryUrl) || '#features',
  };
}

// ---------------------------------------------------------------------------
// Small render helpers
// ---------------------------------------------------------------------------

function linkAttrs(href, track = 'cta') {
  const ext = /^https?:/i.test(href);
  return `href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-track="${esc(track)}"`;
}

function iconOrEmoji(name, cls = 'ico') {
  if (!name) return icon('check', { className: cls });
  const svg = icon(String(name), { className: cls });
  return svg || `<span class="emoji" aria-hidden="true">${esc(name)}</span>`;
}

function stars(value = 5, size = 18) {
  const v = Math.max(0, Math.min(5, Number(value) || 0));
  let out = '';
  for (let i = 1; i <= 5; i += 1) {
    const on = v >= i - 0.25;
    out += icon('star', { size, className: on ? 'star on' : 'star', fill: on, strokeWidth: 1.5 });
  }
  return `<span class="stars" role="img" aria-label="${esc(v)} out of 5 stars">${out}</span>`;
}

function img(src, alt, { cls = '', eager = false, sizes = '' } = {}) {
  const url = safeUrl(src, { allowData: true });
  if (!url) return '';
  return `<img src="${esc(url)}" alt="${esc(alt || '')}"${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${sizes ? ` sizes="${esc(sizes)}"` : ''}>`;
}

function imageSrc(item) {
  if (!item) return '';
  return typeof item === 'string' ? item : item.src || item.url || '';
}

function imageAlt(item, fallback) {
  if (item && typeof item === 'object' && item.alt) return item.alt;
  return fallback;
}

function sectionHead(eyebrow, title, subtitle) {
  if (!title && !subtitle && !eyebrow) return '';
  return `<div class="head reveal">${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ''}${title ? `<h2>${rich(title)}</h2>` : ''}${subtitle ? `<p>${rich(subtitle)}</p>` : ''}</div>`;
}

function money(c, amount) {
  return formatMoney(amount, c.product.currency, c.seo.locale);
}

function priceBlock(c, price, compareAt, { large = false } = {}) {
  if (price === undefined || price === null || price === '') return '';
  const off = percentOff(price, compareAt);
  return `<div class="price${large ? ' price-lg' : ''}"><span class="price-now">${esc(money(c, price))}</span>${off ? `<s class="price-was">${esc(money(c, compareAt))}</s><span class="save">${esc(c.labels.save)} ${off}%</span>` : ''}</div>`;
}

function heroArt(c, t) {
  const hero = c.hero || {};
  const src = hero.image || imageSrc(c.product.images[0]);
  const rating = c.product.rating;
  const off = percentOff(c.product.price, c.product.compareAtPrice);
  const chips = [];
  if (rating && rating.value) {
    chips.push(`<div class="chip chip-a">${icon('star', { size: 16, fill: true, className: 'star on' })}<b>${esc(rating.value)}</b>${rating.count ? `<span>${esc(Number(rating.count).toLocaleString('en-US'))} ${esc(c.labels.reviews)}</span>` : ''}</div>`);
  }
  if (off) chips.push(`<div class="chip chip-b"><b>-${off}%</b><span>${esc(c.labels.off)}</span></div>`);
  if (hero.chip) chips.push(`<div class="chip chip-c">${iconOrEmoji(hero.chipIcon || 'sparkle', 'ico ico-sm')}<span>${esc(hero.chip)}</span></div>`);

  let media;
  if (src && safeUrl(src, { allowData: true })) {
    media = img(src, hero.imageAlt || imageAlt(c.product.images[0], c.product.name), { cls: 'hero-img', eager: true });
  } else {
    const label = hero.emoji ? `<span class="art-emoji">${esc(hero.emoji)}</span>` : `<span class="art-initials">${esc(initials(c.product.name))}</span>`;
    media = `<div class="hero-art" role="img" aria-label="${esc(c.product.name)}">${label}<span class="art-name">${esc(c.product.name)}</span></div>`;
  }
  return `<div class="hero-media reveal"><div class="blob" aria-hidden="true"></div><div class="frame">${media}</div>${chips.join('')}</div>`;
}

// ---------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------

function renderAnnouncement(c) {
  const a = c.announcement;
  if (!a || (!a.text && !a.countdownTo)) return '';
  const deadline = a.countdownTo ? Date.parse(a.countdownTo) : NaN;
  const countdown = Number.isFinite(deadline)
    ? ` <span class="countdown" data-deadline="${deadline}"><span class="cd-label">${esc(c.labels.endsIn)}</span> <b data-cd>--</b></span>`
    : '';
  const inner = `${a.text ? `<span>${rich(a.text)}</span>` : ''}${countdown}`;
  const link = safeUrl(a.url);
  return `<div class="announce" role="note">${link ? `<a ${linkAttrs(link, 'announcement')}>${inner}</a>` : inner}</div>`;
}

function renderHeader(c, cta, present) {
  const b = c.business;
  const L = c.labels;
  const logo = safeUrl(b.logo, { allowData: true });
  const brand = logo
    ? `<img src="${esc(logo)}" alt="${esc(b.name)}" class="logo" height="36">`
    : `<span class="logo-mark" aria-hidden="true">${esc(initials(b.name))}</span><span class="logo-text">${esc(b.name)}</span>`;
  const nav = [
    present.has('features') && ['#features', L.navFeatures],
    present.has('testimonials') && ['#reviews', L.navReviews],
    present.has('pricing') && ['#pricing', L.navPricing],
    present.has('faq') && ['#faq', L.navFaq],
  ].filter(Boolean);
  return `<header class="site-header"><div class="wrap bar"><a href="#top" class="brand">${brand}</a>${nav.length ? `<nav class="nav" aria-label="Sections">${nav.map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join('')}</nav>` : ''}<a class="btn btn-sm" ${linkAttrs(cta.href, 'header_cta')}>${esc(cta.text)}</a></div></header>`;
}

function renderHero(c, cta) {
  const h = c.hero || {};
  const p = c.product;
  const headline = h.headline || p.tagline || p.name;
  const bullets = asArray(h.bullets);
  const rating = p.rating;
  return `<section class="hero" id="top"><div class="wrap hero-grid"><div class="hero-copy reveal">
${h.eyebrow ? `<span class="pill">${iconOrEmoji(h.eyebrowIcon || 'sparkle', 'ico ico-sm')}${esc(h.eyebrow)}</span>` : ''}
<h1>${rich(headline)}</h1>
${h.subheadline || p.description ? `<p class="lead">${rich(h.subheadline || p.description)}</p>` : ''}
${bullets.length ? `<ul class="ticks">${bullets.map((x) => `<li>${icon('check', { size: 18, strokeWidth: 3 })}<span>${rich(x)}</span></li>`).join('')}</ul>` : ''}
${h.showPrice === false ? '' : priceBlock(c, p.price, p.compareAtPrice, { large: true })}
${p.stockNote ? `<p class="stock">${icon('flame', { size: 16 })} ${esc(p.stockNote)}</p>` : ''}
<div class="actions"><a class="btn btn-lg" id="hero-cta" ${linkAttrs(cta.href, 'hero_cta')}>${esc(cta.text)} ${icon('arrow', { size: 18, strokeWidth: 2.5 })}</a>${cta.secondaryText ? `<a class="btn btn-ghost btn-lg" href="${esc(cta.secondaryHref)}">${esc(cta.secondaryText)}</a>` : ''}</div>
${h.note ? `<p class="micro">${rich(h.note)}</p>` : ''}
${rating && rating.value ? `<div class="rating-line">${stars(rating.value)}<span><b>${esc(rating.value)}/5</b>${rating.count ? ` · ${esc(Number(rating.count).toLocaleString('en-US'))} ${esc(c.labels.reviews)}` : ''}</span></div>` : ''}
</div>${heroArt(c)}</div></section>`;
}

function renderTrust(c) {
  const t = c.trust;
  if (!t) return '';
  const stats = asArray(t.stats);
  const logos = asArray(t.logos);
  const badges = asArray(t.badges);
  if (!stats.length && !logos.length && !badges.length) return '';
  return `<section class="trust" aria-label="Why customers trust us"><div class="wrap">
${badges.length ? `<ul class="badges reveal">${badges.map((b) => `<li>${iconOrEmoji(b.icon || 'check')}<span>${esc(b.text || b)}</span></li>`).join('')}</ul>` : ''}
${stats.length ? `<div class="stats reveal">${stats.map((s) => `<div class="stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div>` : ''}
${logos.length ? `<div class="logos reveal">${t.logosTitle ? `<p class="logos-title">${esc(t.logosTitle)}</p>` : ''}<div class="logo-row">${logos.map((l) => (l.src ? img(l.src, l.name, { cls: 'logo-img' }) : `<span class="logo-word">${esc(l.name || l)}</span>`)).join('')}</div></div>` : ''}
</div></section>`;
}

function renderProblem(c) {
  const p = c.problem;
  if (!p || !asArray(p.points).length) return '';
  return `<section class="section" id="problem"><div class="wrap narrow">${sectionHead(p.eyebrow, p.title || c.labels.problemTitle, p.subtitle)}
<ul class="pains reveal">${asArray(p.points).map((x) => `<li>${icon('x', { size: 18, strokeWidth: 3 })}<span>${rich(x)}</span></li>`).join('')}</ul>
${p.solution ? `<p class="solution reveal">${rich(p.solution)}</p>` : ''}</div></section>`;
}

function renderFeatures(c) {
  const f = c.features;
  const items = asArray(f && f.items);
  if (!items.length) return '';
  return `<section class="section alt" id="features"><div class="wrap">${sectionHead(f.eyebrow, f.title || c.labels.featuresTitle, f.subtitle)}
<div class="grid features-grid${items.length % 3 === 0 ? ' c3' : ''}">${items.map((it) => `<article class="card feature reveal"><div class="feature-icon">${iconOrEmoji(it.icon || 'check')}</div><h3>${esc(it.title)}</h3><p>${rich(it.text || '')}</p></article>`).join('')}</div></div></section>`;
}

function renderHighlights(c) {
  const h = c.highlights;
  const items = asArray(h && h.items);
  if (!items.length) return '';
  return `<section class="section" id="highlights"><div class="wrap">${sectionHead(h.eyebrow, h.title || c.labels.highlightsTitle, h.subtitle)}
${items.map((it, i) => `<div class="split${i % 2 ? ' flip' : ''} reveal"><div class="split-media">${it.image ? img(it.image, it.imageAlt || it.title, { cls: 'rounded' }) : `<div class="split-art">${iconOrEmoji(it.icon || 'sparkle', 'ico ico-xl')}</div>`}</div><div class="split-copy">${it.eyebrow ? `<span class="eyebrow">${esc(it.eyebrow)}</span>` : ''}<h3>${rich(it.title)}</h3><p>${rich(it.text || '')}</p>${asArray(it.bullets).length ? `<ul class="ticks">${asArray(it.bullets).map((x) => `<li>${icon('check', { size: 18, strokeWidth: 3 })}<span>${rich(x)}</span></li>`).join('')}</ul>` : ''}</div></div>`).join('')}
</div></section>`;
}

function renderVideo(c) {
  const v = c.video;
  if (!v) return '';
  const id = youtubeId(v.youtube || v.url || '');
  const file = !id && v.src ? safeUrl(v.src) : '';
  if (!id && !file) return '';
  const poster = safeUrl(v.poster, { allowData: true }) || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '');
  const player = id
    ? `<button class="video-lite" type="button" data-yt="${esc(id)}" aria-label="${esc(c.labels.playVideo)}" style="background-image:url('${esc(poster)}')"><span class="play">${icon('play', { size: 30, fill: true })}</span></button>`
    : `<video controls preload="metadata" playsinline${poster ? ` poster="${esc(poster)}"` : ''}><source src="${esc(file)}"></video>`;
  return `<section class="section alt" id="video"><div class="wrap narrow">${sectionHead(v.eyebrow, v.title || c.labels.videoTitle, v.subtitle)}<div class="video reveal">${player}</div></div></section>`;
}

function renderGallery(c) {
  const g = c.gallery;
  const images = asArray(g && g.images).filter((x) => safeUrl(imageSrc(x), { allowData: true }));
  if (!images.length) return '';
  return `<section class="section" id="gallery"><div class="wrap">${sectionHead(g.eyebrow, g.title || c.labels.galleryTitle, g.subtitle)}
<div class="gallery">${images.map((im, i) => `<button type="button" class="g-item reveal" data-full="${esc(safeUrl(imageSrc(im), { allowData: true }))}" aria-label="${esc(imageAlt(im, `${c.product.name} photo ${i + 1}`))}">${img(imageSrc(im), imageAlt(im, `${c.product.name} photo ${i + 1}`))}</button>`).join('')}</div></div>
<dialog class="lightbox" id="lightbox"><button type="button" class="lb-close" aria-label="${esc(c.labels.close)}">${icon('x')}</button><img alt=""></dialog></section>`;
}

function renderSteps(c) {
  const s = c.steps;
  const items = asArray(s && s.items);
  if (!items.length) return '';
  return `<section class="section alt" id="how"><div class="wrap">${sectionHead(s.eyebrow, s.title || c.labels.stepsTitle, s.subtitle)}
<ol class="steps">${items.map((it, i) => `<li class="step reveal"><span class="step-n">${i + 1}</span><h3>${esc(it.title)}</h3><p>${rich(it.text || '')}</p></li>`).join('')}</ol></div></section>`;
}

function comparisonCell(value) {
  if (value === true) return `<span class="yes">${icon('check', { size: 20, strokeWidth: 3 })}<span class="sr">Yes</span></span>`;
  if (value === false) return `<span class="no">${icon('x', { size: 18, strokeWidth: 2.5 })}<span class="sr">No</span></span>`;
  return esc(value ?? '');
}

function renderComparison(c) {
  const cmp = c.comparison;
  const rows = asArray(cmp && cmp.rows);
  if (!rows.length) return '';
  const cols = asArray(cmp.columns).length ? asArray(cmp.columns) : [c.business.name || c.labels.us, c.labels.others];
  return `<section class="section" id="compare"><div class="wrap narrow">${sectionHead(cmp.eyebrow, cmp.title || c.labels.comparisonTitle, cmp.subtitle)}
<div class="table-wrap reveal"><table class="compare"><thead><tr><th scope="col"><span class="sr">Feature</span></th>${cols.map((col, i) => `<th scope="col"${i === 0 ? ' class="ours"' : ''}>${esc(col)}</th>`).join('')}</tr></thead><tbody>
${rows.map((r) => { const vals = asArray(r.values); return `<tr><th scope="row">${esc(r.label)}</th>${cols.map((_, i) => `<td${i === 0 ? ' class="ours"' : ''}>${comparisonCell(vals[i])}</td>`).join('')}</tr>`; }).join('')}
</tbody></table></div></div></section>`;
}

function renderTestimonials(c) {
  const t = c.testimonials;
  const items = asArray(t && t.items).filter((x) => x && x.quote);
  if (!items.length) return '';
  return `<section class="section alt" id="reviews"><div class="wrap">${sectionHead(t.eyebrow, t.title || c.labels.testimonialsTitle, t.subtitle)}
<div class="quotes">${items.map((q) => {
    const avatar = safeUrl(q.avatar, { allowData: true });
    return `<figure class="card quote reveal">${stars(q.rating ?? 5, 16)}<blockquote>${rich(q.quote)}</blockquote><figcaption>${avatar ? `<img src="${esc(avatar)}" alt="" class="avatar" loading="lazy">` : `<span class="avatar avatar-i" aria-hidden="true">${esc(initials(q.name))}</span>`}<span><b>${esc(q.name || '')}</b>${q.role ? `<small>${esc(q.role)}</small>` : ''}${q.verified ? `<small class="verified">${icon('check', { size: 12, strokeWidth: 3 })} ${esc(c.labels.verified)}</small>` : ''}</span></figcaption></figure>`;
  }).join('')}</div></div></section>`;
}

function renderPricing(c, cta) {
  const p = c.pricing;
  const plans = asArray(p && p.plans);
  if (!plans.length) return '';
  const hasForm = isPlainObject(c.order);
  return `<section class="section" id="pricing"><div class="wrap">${sectionHead(p.eyebrow, p.title || c.labels.pricingTitle, p.subtitle)}
<div class="plans">${plans.map((pl) => {
    const own = safeUrl(pl.url);
    const href = own || (hasForm ? '#order' : cta.href);
    const off = percentOff(pl.price, pl.compareAtPrice);
    return `<article class="card plan${pl.highlight ? ' featured' : ''} reveal">${pl.highlight ? `<span class="ribbon">${esc(pl.badge || c.labels.mostPopular)}</span>` : pl.badge ? `<span class="ribbon soft">${esc(pl.badge)}</span>` : ''}
<h3>${esc(pl.name)}</h3>${pl.description ? `<p class="plan-desc">${rich(pl.description)}</p>` : ''}
<div class="plan-price"><b>${esc(money(c, pl.price))}</b>${pl.period ? `<span>/${esc(pl.period)}</span>` : ''}</div>
${off ? `<p class="plan-save"><s>${esc(money(c, pl.compareAtPrice))}</s> <span class="save">${esc(c.labels.save)} ${off}%</span></p>` : '<p class="plan-save">&nbsp;</p>'}
<ul class="ticks">${asArray(pl.features).map((x) => `<li>${icon('check', { size: 18, strokeWidth: 3 })}<span>${rich(x)}</span></li>`).join('')}</ul>
<a class="btn${pl.highlight ? '' : ' btn-ghost'} btn-block" ${linkAttrs(href, 'plan_cta')}${!own && hasForm ? ` data-plan="${esc(pl.name)}"` : ''}>${esc(pl.cta || cta.text)}</a></article>`;
  }).join('')}</div>${p.note ? `<p class="center muted small reveal">${rich(p.note)}</p>` : ''}</div></section>`;
}

function renderGuarantee(c) {
  const g = c.guarantee;
  if (!g || !g.text) return '';
  return `<section class="section alt" id="guarantee"><div class="wrap narrow"><div class="card guarantee reveal"><div class="seal">${iconOrEmoji(g.icon || 'shield', 'ico ico-xl')}</div><div><h2>${rich(g.title || c.labels.guaranteeTitle)}</h2><p>${rich(g.text)}</p>${g.signature ? `<p class="signature">— ${esc(g.signature)}</p>` : ''}</div></div></div></section>`;
}

function fieldDefs(c) {
  const L = c.labels;
  const o = c.order || {};
  const plans = asArray(c.pricing && c.pricing.plans);
  const presets = {
    name: { label: L.name, type: 'text', autocomplete: 'name', required: true },
    phone: { label: L.phone, type: 'tel', autocomplete: 'tel', required: true },
    email: { label: L.email, type: 'email', autocomplete: 'email', required: false },
    address: { label: L.address, type: 'textarea', autocomplete: 'street-address', required: true },
    city: { label: L.city, type: 'text', autocomplete: 'address-level2', required: true },
    quantity: { label: L.quantity, type: 'number', required: true },
    variant: { label: c.product.variantLabel || L.variant, type: 'select', options: c.product.variants, required: true },
    plan: { label: L.plan, type: 'select', options: plans.map((pl) => pl.name), required: true },
    note: { label: L.note, type: 'textarea', required: false },
  };
  let fields = asArray(o.fields).length ? asArray(o.fields) : ['name', 'phone', 'address', 'quantity', 'note'];
  const names = fields.map((f) => (typeof f === 'string' ? f : f.name));
  if (plans.length && !names.includes('plan')) fields = ['plan', ...fields];
  if (c.product.variants.length && !names.includes('variant')) fields = [...fields.slice(0, 1), 'variant', ...fields.slice(1)];
  return fields
    .map((f) => {
      const base = typeof f === 'string' ? { name: f } : { ...f };
      const preset = presets[base.name] || { label: base.name, type: 'text', required: false };
      return { ...preset, ...base, options: asArray(base.options).length ? asArray(base.options) : preset.options || [] };
    })
    .filter((f) => f.name && !(f.type === 'select' && f.options.length === 0));
}

function renderField(f) {
  const id = `f-${esc(f.name)}`;
  const req = f.required ? ' required' : '';
  const ph = f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : '';
  const ac = f.autocomplete ? ` autocomplete="${esc(f.autocomplete)}"` : '';
  let control;
  if (f.type === 'textarea') control = `<textarea id="${id}" name="${esc(f.name)}" rows="3"${req}${ph}${ac}></textarea>`;
  else if (f.type === 'select') {
    control = `<select id="${id}" name="${esc(f.name)}"${req}>${f.options.map((opt) => `<option value="${esc(opt)}">${esc(opt)}</option>`).join('')}</select>`;
  } else if (f.type === 'number') {
    control = `<div class="qty"><button type="button" data-step="-1" aria-label="Decrease">−</button><input id="${id}" name="${esc(f.name)}" type="number" inputmode="numeric" min="1" max="${esc(f.max || 99)}" value="${esc(f.default || 1)}"${req}><button type="button" data-step="1" aria-label="Increase">+</button></div>`;
  } else {
    const type = ['text', 'tel', 'email', 'date', 'url'].includes(f.type) ? f.type : 'text';
    control = `<input id="${id}" name="${esc(f.name)}" type="${type}"${req}${ph}${ac}>`;
  }
  return `<div class="field field-${esc(f.type)}"><label for="${id}">${esc(f.label)}${f.required ? ' <span aria-hidden="true">*</span>' : ''}</label>${control}</div>`;
}

function renderOrder(c) {
  const o = c.order;
  if (!isPlainObject(o)) return '';
  const L = c.labels;
  const fields = fieldDefs(c);
  const action = o.action || (o.endpoint ? 'endpoint' : c.business.whatsapp ? 'whatsapp' : 'email');
  const endpoint = safeUrl(o.endpoint);
  const thumb = imageSrc(c.product.images[0]) || (c.hero && c.hero.image);
  const shipping = toNumber(o.shipping);
  return `<section class="section" id="order"><div class="wrap">${sectionHead(o.eyebrow, o.title || L.orderTitle, o.subtitle)}
<div class="order-grid"><aside class="card summary reveal">
<div class="sum-product">${thumb && safeUrl(thumb, { allowData: true }) ? img(thumb, c.product.name, { cls: 'sum-thumb' }) : `<span class="sum-thumb sum-i">${esc(c.hero && c.hero.emoji ? c.hero.emoji : initials(c.product.name))}</span>`}<div><b>${esc(c.product.name)}</b>${priceBlock(c, c.product.price, c.product.compareAtPrice)}</div></div>
<dl class="sum-lines"><div><dt>${esc(L.subtotal)}</dt><dd data-subtotal>—</dd></div><div><dt>${esc(o.shippingLabel || L.shipping)}</dt><dd data-shipping>${Number.isFinite(shipping) && shipping > 0 ? esc(money(c, shipping)) : esc(L.free)}</dd></div><div class="sum-total"><dt>${esc(L.total)}</dt><dd data-total>—</dd></div></dl>
${asArray(o.perks).length ? `<ul class="perks">${asArray(o.perks).map((p) => `<li>${iconOrEmoji(p.icon || 'check', 'ico ico-sm')}<span>${esc(p.text || p)}</span></li>`).join('')}</ul>` : ''}
${o.paymentNote ? `<p class="pay-note">${icon('lock', { size: 16 })} ${rich(o.paymentNote)}</p>` : ''}
</aside>
<form class="card order-form reveal" id="order-form" data-action="${esc(action)}"${endpoint ? ` action="${esc(endpoint)}" method="POST"` : ''} novalidate>
${fields.map(renderField).join('')}
<input type="text" name="_gotcha" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
<button class="btn btn-lg btn-block" type="submit" data-label="${esc(o.submitText || (action === 'whatsapp' ? L.submitWhatsapp : L.submit))}">${action === 'whatsapp' ? icon('chat', { size: 18 }) : ''} ${esc(o.submitText || (action === 'whatsapp' ? L.submitWhatsapp : L.submit))}</button>
<p class="form-msg" role="status" aria-live="polite"></p>
${o.disclaimer ? `<p class="micro center">${rich(o.disclaimer)}</p>` : ''}
</form></div></div></section>`;
}

function renderFaq(c) {
  const f = c.faq;
  const items = asArray(f && f.items).filter((x) => x && x.q);
  if (!items.length) return '';
  return `<section class="section alt" id="faq"><div class="wrap narrow">${sectionHead(f.eyebrow, f.title || c.labels.faqTitle, f.subtitle)}
<div class="faq">${items.map((it, i) => `<details class="reveal"${i === 0 ? ' open' : ''}><summary>${esc(it.q)}<span class="plus" aria-hidden="true"></span></summary><div class="answer"><p>${rich(it.a || '')}</p></div></details>`).join('')}</div></div></section>`;
}

function renderFinalCta(c, cta) {
  const f = c.finalCta || {};
  const headline = f.headline || `Ready to try ${c.product.name}?`;
  return `<section class="final"><div class="wrap final-inner reveal"><h2>${rich(headline)}</h2>${f.subheadline ? `<p>${rich(f.subheadline)}</p>` : ''}<a class="btn btn-lg btn-invert" ${linkAttrs(cta.href, 'final_cta')}>${esc(f.buttonText || cta.text)} ${icon('arrow', { size: 18, strokeWidth: 2.5 })}</a>${f.note ? `<p class="micro">${rich(f.note)}</p>` : ''}</div></section>`;
}

const SOCIAL_LABELS = {
  facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', x: 'X', twitter: 'X',
  linkedin: 'LinkedIn', pinterest: 'Pinterest', threads: 'Threads', whatsapp: 'WhatsApp', website: 'Website',
};

function renderFooter(c) {
  const b = c.business;
  const f = c.footer || {};
  const socials = isPlainObject(b.socials) ? Object.entries(b.socials).filter(([, url]) => safeUrl(url)) : [];
  const links = asArray(f.links).filter((l) => l && safeUrl(l.url));
  const year = new Date().getFullYear();
  const contact = [
    b.phone && `<a href="tel:${esc(String(b.phone).replace(/[^\d+]/g, ''))}">${icon('phone', { size: 16 })} ${esc(b.phone)}</a>`,
    b.email && `<a href="mailto:${esc(b.email)}">${icon('mail', { size: 16 })} ${esc(b.email)}</a>`,
    b.address && `<span>${icon('map', { size: 16 })} ${esc(b.address)}</span>`,
  ].filter(Boolean);
  return `<footer class="footer"><div class="wrap foot-grid"><div><p class="foot-brand">${esc(b.name)}</p>${f.text || b.tagline ? `<p class="muted">${rich(f.text || b.tagline)}</p>` : ''}</div>
${contact.length ? `<div class="foot-contact">${contact.join('')}</div>` : ''}
${socials.length || links.length ? `<div class="foot-links">${socials.map(([k, url]) => `<a href="${esc(safeUrl(url))}" target="_blank" rel="noopener">${esc(SOCIAL_LABELS[k] || k)}</a>`).join('')}${links.map((l) => `<a href="${esc(safeUrl(l.url))}">${esc(l.text || l.url)}</a>`).join('')}</div>` : ''}
</div><div class="wrap foot-bottom"><span>© ${year} ${esc(b.legalName || b.name)}. ${esc(c.labels.rights)}</span>${f.credit === false ? '' : '<span class="credit">Built with <a href="https://github.com/farhanhabibfaraz/one-shot-landing-page" target="_blank" rel="noopener">OneShot Landing</a></span>'}</div></footer>`;
}

function renderStickyBar(c, cta) {
  if (c.stickyBar === false) return '';
  return `<div class="sticky-bar" id="sticky-bar" aria-hidden="true"><div><b>${esc(c.product.name)}</b>${c.product.price !== undefined ? `<span>${esc(money(c, c.product.price))}</span>` : ''}</div><a class="btn btn-sm" tabindex="-1" ${linkAttrs(cta.href, 'sticky_cta')}>${esc(cta.text)}</a></div>`;
}

function renderWhatsappFloat(c) {
  const b = c.business;
  if (!b.whatsapp || c.floatingWhatsapp === false) return '';
  const href = whatsappLink(b.whatsapp, `Hi ${b.name}! I have a question about ${c.product.name}.`);
  return `<a class="wa-float" href="${esc(href)}" target="_blank" rel="noopener" aria-label="${esc(c.labels.chatWhatsapp)}" data-track="whatsapp_chat"><svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.6-.3z"/></svg></a>`;
}

// ---------------------------------------------------------------------------
// <head>: SEO, social cards, structured data, analytics
// ---------------------------------------------------------------------------

function absoluteUrl(url, base) {
  const safe = safeUrl(url);
  if (!safe || /^data:/i.test(safe)) return '';
  if (/^https?:/i.test(safe)) return safe;
  if (!base) return '';
  try {
    return new URL(safe, base).href;
  } catch {
    return '';
  }
}

function jsonForScript(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

function structuredData(c) {
  const p = c.product;
  const base = c.seo.url;
  const images = [c.hero && c.hero.image, ...p.images.map(imageSrc), c.seo.image]
    .map((u) => absoluteUrl(u, base))
    .filter(Boolean);
  const price = toNumber(p.price);
  const product = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: c.seo.description || p.description || (c.hero && c.hero.subheadline) || '',
    brand: { '@type': 'Brand', name: p.brand || c.business.name },
  };
  if (images.length) product.image = [...new Set(images)];
  if (p.sku) product.sku = p.sku;
  if (Number.isFinite(price)) {
    product.offers = {
      '@type': 'Offer',
      price: price.toFixed(2),
      priceCurrency: p.currency,
      availability: `https://schema.org/${p.availability || 'InStock'}`,
      ...(base ? { url: base } : {}),
    };
  }
  if (p.rating && p.rating.value && p.rating.count) {
    product.aggregateRating = { '@type': 'AggregateRating', ratingValue: String(p.rating.value), reviewCount: String(p.rating.count) };
  }
  const blocks = [product];
  const faq = asArray(c.faq && c.faq.items).filter((x) => x && x.q && x.a);
  if (faq.length) {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
    });
  }
  return blocks.map((b) => `<script type="application/ld+json">${jsonForScript(b)}</script>`).join('\n');
}

function faviconTag(c, t) {
  const custom = safeUrl(c.seo.favicon, { allowData: true });
  if (custom) return `<link rel="icon" href="${esc(custom)}">`;
  const glyph = c.seo.faviconEmoji || initials(c.business.name).slice(0, 1);
  const svg = c.seo.faviconEmoji
    ? `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>${glyph}</text></svg>`
    : `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='24' fill='${t.primary}'/><text x='50' y='68' font-family='Arial' font-weight='700' font-size='56' text-anchor='middle' fill='${t.onPrimary}'>${glyph}</text></svg>`;
  return `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(svg)}">`;
}

function analyticsTags(c) {
  const a = c.analytics || {};
  const out = [];
  if (typeof a.ga4 === 'string' && /^G-[A-Z0-9]{4,}$/i.test(a.ga4)) {
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(a.ga4)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${esc(a.ga4)}');</script>`);
  }
  if (a.metaPixel && /^\d{6,20}$/.test(String(a.metaPixel))) {
    out.push(`<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${esc(a.metaPixel)}');fbq('track','PageView');fbq('track','ViewContent');</script>`);
  }
  if (typeof a.plausible === 'string' && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(a.plausible)) {
    out.push(`<script defer data-domain="${esc(a.plausible)}" src="https://plausible.io/js/script.js"></script>`);
  }
  if (typeof a.tiktokPixel === 'string' && /^[A-Z0-9]{10,30}$/i.test(a.tiktokPixel)) {
    out.push(`<script>!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var n="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=n;var o=d.createElement("script");o.type="text/javascript";o.async=!0;o.src=n+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${esc(a.tiktokPixel)}');ttq.page()}(window,document,'ttq');</script>`);
  }
  return out.join('\n');
}

// ---------------------------------------------------------------------------
// CSS
// ---------------------------------------------------------------------------

export function buildCss(t) {
  const shadow = t.dark
    ? '0 0 0 1px rgba(255,255,255,.02), 0 20px 40px -24px rgba(0,0,0,.8)'
    : `0 1px 2px rgba(16,24,40,.04), 0 12px 32px -16px ${rgba(t.text, 0.16)}`;
  return `:root{--primary:${t.primary};--on-primary:${t.onPrimary};--primary-soft:${t.primarySoft};--primary-shadow:${t.primaryShadow};--accent:${t.accent};--on-accent:${t.onAccent};--bg:${t.bg};--surface:${t.surface};--alt:${t.alt};--text:${t.text};--muted:${t.muted};--border:${t.border};--star:${t.star};--font-heading:${t.headingFont};--font-body:${t.bodyFont};--hw:${t.headingWeight};--r-card:${t.radius.card};--r-btn:${t.radius.button};--r-img:${t.radius.image};--shadow:${shadow};--grad:linear-gradient(135deg,${t.primary},${mixColors(t.primary, t.accent, 0.55)});color-scheme:${t.dark ? 'dark' : 'light'}}
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%;scroll-padding-top:84px}
body{margin:0;background:var(--bg);color:var(--text);font:400 17px/1.65 var(--font-body);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;overflow-x:hidden}
img{max-width:100%;height:auto;display:block}
a{color:inherit}
h1,h2,h3{font-family:var(--font-heading);font-weight:var(--hw);line-height:1.12;letter-spacing:-.02em;margin:0 0 .5em;text-wrap:balance}
h3{font-size:1.2rem;letter-spacing:-.01em}
p{margin:0 0 1em}
ul,ol{margin:0;padding:0;list-style:none}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:4px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.skip:focus{position:fixed;top:12px;left:12px;width:auto;height:auto;clip:auto;z-index:100;padding:10px 16px;background:var(--surface);color:var(--text);border-radius:8px;box-shadow:var(--shadow)}
.wrap{width:min(1160px,100% - 40px);margin-inline:auto}
.narrow{width:min(860px,100% - 40px)}
.center{text-align:center}.muted{color:var(--muted)}.small{font-size:.92rem}
.ico{flex:none}.ico-sm{width:16px;height:16px}.ico-xl{width:40px;height:40px}
.emoji{font-size:1.5em;line-height:1}
.section{padding:clamp(64px,9vw,112px) 0}
.section.alt{background:var(--alt)}
.head{max-width:740px;margin:0 auto clamp(36px,5vw,60px);text-align:center}
.head h2{font-size:clamp(1.85rem,3.6vw,2.75rem)}
.head p{color:var(--muted);font-size:1.12rem;margin:0}
.eyebrow{display:inline-block;font-size:.78rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--primary);margin-bottom:.8rem}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:.55em;padding:14px 26px;border-radius:var(--r-btn);border:2px solid var(--primary);background:var(--primary);color:var(--on-primary);font:700 1rem/1.2 var(--font-body);text-decoration:none;cursor:pointer;box-shadow:0 12px 24px -12px var(--primary-shadow);transition:transform .18s ease,box-shadow .18s ease,background .18s ease;-webkit-tap-highlight-color:transparent}
.btn:hover{transform:translateY(-2px);box-shadow:0 18px 30px -14px var(--primary-shadow)}
.btn:active{transform:translateY(0)}
.btn-lg{padding:17px 30px;font-size:1.06rem}
.btn-sm{padding:10px 18px;font-size:.92rem;box-shadow:none}
.btn-block{width:100%}
.btn-ghost{background:transparent;color:var(--text);border-color:var(--border);box-shadow:none}
.btn-ghost:hover{border-color:var(--primary);color:var(--primary);box-shadow:none}
.btn-invert{background:var(--on-primary);color:var(--primary);border-color:var(--on-primary);box-shadow:0 16px 34px -14px rgba(0,0,0,.45)}
.btn[disabled]{opacity:.65;cursor:progress;transform:none}
.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--r-card);padding:clamp(22px,3vw,32px);box-shadow:var(--shadow)}
.announce{background:var(--text);color:var(--bg);font-size:.9rem;font-weight:600;text-align:center;padding:9px 16px}
.announce a{text-decoration:none}
.countdown{display:inline-flex;gap:.4em;align-items:center;margin-inline-start:.6em;padding:2px 10px;border-radius:999px;background:var(--accent);color:var(--on-accent);font-variant-numeric:tabular-nums}
.cd-label{opacity:.85;font-weight:500}
.site-header{position:sticky;top:0;z-index:40;background:${rgba(t.bg, 0.86)};backdrop-filter:saturate(1.6) blur(14px);-webkit-backdrop-filter:saturate(1.6) blur(14px);border-bottom:1px solid var(--border)}
.bar{display:flex;align-items:center;gap:24px;height:68px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;font-weight:800;font-family:var(--font-heading);font-size:1.15rem;letter-spacing:-.01em;margin-inline-end:auto;min-width:0}
.logo{height:36px;width:auto}
.logo-mark{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:var(--grad);color:var(--on-primary);font-size:.95rem;font-family:var(--font-body);flex:none}
.logo-text{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nav{display:flex;gap:26px}
.nav a{text-decoration:none;color:var(--muted);font-weight:600;font-size:.95rem}
.nav a:hover{color:var(--text)}
.hero{position:relative;padding:clamp(40px,7vw,96px) 0 clamp(56px,8vw,110px);overflow:hidden;background:radial-gradient(900px 500px at 85% 10%,${rgba(t.primary, t.dark ? 0.22 : 0.12)},transparent 60%),radial-gradient(700px 420px at 0% 100%,${rgba(t.accent, t.dark ? 0.16 : 0.1)},transparent 60%)}
.hero-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(36px,6vw,80px);align-items:center}
.pill{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:var(--primary-soft);color:var(--primary);font-weight:700;font-size:.85rem;margin-bottom:22px}
.hero h1{font-size:clamp(2.35rem,5.2vw,4rem);margin-bottom:.4em}
.lead{font-size:clamp(1.08rem,1.6vw,1.25rem);color:var(--muted);max-width:36em;margin-bottom:1.3em}
.ticks{display:grid;gap:10px;margin:0 0 1.5em}
.ticks li{display:flex;gap:10px;align-items:flex-start}
.ticks svg{color:var(--primary);margin-top:4px}
.price{display:flex;align-items:baseline;flex-wrap:wrap;gap:10px 12px;margin:0 0 1.2em}
.price-now{font-family:var(--font-heading);font-weight:var(--hw);font-size:1.6rem;letter-spacing:-.02em}
.price-lg .price-now{font-size:clamp(2rem,3.4vw,2.6rem)}
.price-was{color:var(--muted);font-size:1.1rem}
.save{display:inline-block;padding:3px 10px;border-radius:999px;background:var(--accent);color:var(--on-accent);font-size:.8rem;font-weight:800;letter-spacing:.02em}
.stock{display:flex;align-items:center;gap:6px;color:var(--accent);font-weight:700;font-size:.95rem;margin:-.4em 0 1.2em}
.actions{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:16px}
.micro{font-size:.88rem;color:var(--muted);margin:0}
.rating-line{display:flex;align-items:center;gap:10px;margin-top:20px;font-size:.95rem;color:var(--muted)}
.rating-line b{color:var(--text)}
.stars{display:inline-flex;gap:2px;color:var(--border)}
.star.on{color:var(--star)}
.hero-media{position:relative}
.blob{position:absolute;inset:6% 4% 2% 8%;background:var(--grad);border-radius:42% 58% 63% 37%/41% 44% 56% 59%;filter:blur(2px);opacity:${t.dark ? 0.5 : 0.22};transform:rotate(-6deg)}
.frame{position:relative;border-radius:var(--r-img);overflow:hidden;box-shadow:0 40px 80px -40px ${rgba(t.dark ? '#000000' : t.text, 0.55)};background:var(--surface);aspect-ratio:1/1}
.hero-img{width:100%;height:100%;object-fit:cover}
.hero-art{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;width:100%;height:100%;background:radial-gradient(circle at 30% 20%,${rgba(t.accent, 0.35)},transparent 55%),var(--grad);color:var(--on-primary);text-align:center;padding:24px}
.art-emoji{font-size:clamp(5rem,12vw,9rem);line-height:1;filter:drop-shadow(0 18px 24px rgba(0,0,0,.25))}
.art-initials{font-family:var(--font-heading);font-weight:800;font-size:clamp(4rem,10vw,7rem);line-height:1}
.art-name{font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:.85rem;opacity:.9}
.chip{position:absolute;display:flex;align-items:center;gap:8px;padding:10px 16px;border-radius:16px;background:var(--surface);color:var(--text);border:1px solid var(--border);box-shadow:var(--shadow);font-size:.9rem;white-space:nowrap;animation:float 6s ease-in-out infinite}
.chip span{color:var(--muted)}
.chip-a{left:-18px;bottom:12%}
.chip-b{right:-12px;top:8%;background:var(--accent);color:var(--on-accent);border-color:transparent;animation-delay:-2s}
.chip-b span{color:inherit;opacity:.9}
.chip-c{right:6%;bottom:-16px;animation-delay:-4s}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
.trust{padding:28px 0;border-block:1px solid var(--border);background:var(--surface)}
.badges{display:flex;flex-wrap:wrap;justify-content:center;gap:14px 34px}
.badges li{display:flex;align-items:center;gap:10px;font-weight:600;font-size:.95rem}
.badges svg{color:var(--primary)}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:20px;text-align:center}
.badges+.stats{margin-top:28px;padding-top:28px;border-top:1px dashed var(--border)}
.stat b{display:block;font-family:var(--font-heading);font-weight:var(--hw);font-size:clamp(1.7rem,3vw,2.3rem);letter-spacing:-.02em;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.stat span{color:var(--muted);font-size:.92rem}
.logos{margin-top:24px;text-align:center}
.logos-title{font-size:.78rem;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);font-weight:700}
.logo-row{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:18px 44px;opacity:.75}
.logo-img{height:28px;width:auto;filter:grayscale(1)}
.logo-word{font-family:var(--font-heading);font-weight:800;font-size:1.2rem;letter-spacing:-.01em;color:var(--muted)}
.pains{display:grid;gap:12px;max-width:640px;margin:0 auto}
.pains li{display:flex;gap:14px;align-items:flex-start;padding:16px 20px;border-radius:var(--r-card);background:var(--surface);border:1px solid var(--border);font-weight:500}
.pains svg{color:#e5484d;margin-top:4px}
.solution{max-width:640px;margin:28px auto 0;text-align:center;font-size:1.2rem;font-weight:600}
.grid{display:grid;gap:clamp(16px,2.4vw,24px)}
.features-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}
.features-grid.c3{grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}
.feature h3{margin-top:18px}
.feature p{color:var(--muted);margin:0}
.feature-icon{display:grid;place-items:center;width:52px;height:52px;border-radius:14px;background:var(--primary-soft);color:var(--primary)}
.split{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5vw,72px);align-items:center}
.split+.split{margin-top:clamp(48px,7vw,88px)}
.split.flip .split-media{order:2}
.split-copy h3{font-size:clamp(1.5rem,2.6vw,2rem)}
.split-copy p{color:var(--muted);font-size:1.08rem}
.rounded{border-radius:var(--r-img);box-shadow:var(--shadow);width:100%;aspect-ratio:4/3;object-fit:cover}
.split-art{display:grid;place-items:center;aspect-ratio:4/3;border-radius:var(--r-img);background:var(--grad);color:var(--on-primary)}
.split-art .ico-xl{width:84px;height:84px}
.video{border-radius:var(--r-img);overflow:hidden;box-shadow:var(--shadow);aspect-ratio:16/9;background:#000}
.video iframe,.video video{width:100%;height:100%;border:0;display:block}
.video-lite{position:relative;display:grid;place-items:center;width:100%;height:100%;border:0;padding:0;cursor:pointer;background:#111 center/cover no-repeat}
.play{display:grid;place-items:center;width:84px;height:84px;border-radius:50%;background:var(--primary);color:var(--on-primary);box-shadow:0 18px 40px -10px rgba(0,0,0,.6);transition:transform .2s ease;padding-left:4px}
.video-lite:hover .play{transform:scale(1.08)}
.gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:14px}
.g-item{padding:0;border:0;background:none;cursor:zoom-in;border-radius:var(--r-card);overflow:hidden;aspect-ratio:1/1}
.g-item img{width:100%;height:100%;object-fit:cover;transition:transform .4s ease}
.g-item:hover img{transform:scale(1.05)}
.lightbox{border:0;padding:0;background:transparent;max-width:min(92vw,1100px);max-height:90vh}
.lightbox::backdrop{background:rgba(0,0,0,.82)}
.lightbox img{max-height:86vh;width:auto;margin:auto;border-radius:12px}
.lb-close{position:fixed;top:16px;right:16px;width:44px;height:44px;border-radius:50%;border:0;background:#fff;color:#111;cursor:pointer;display:grid;place-items:center}
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:24px;counter-reset:s}
.step{position:relative;padding:28px;border-radius:var(--r-card);background:var(--surface);border:1px solid var(--border)}
.step-n{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--grad);color:var(--on-primary);font-weight:800;font-size:1.1rem;margin-bottom:16px}
.step p{color:var(--muted);margin:0}
.table-wrap{overflow-x:auto;border-radius:var(--r-card);border:1px solid var(--border);background:var(--surface);box-shadow:var(--shadow)}
.compare{width:100%;border-collapse:collapse;min-width:460px}
.compare th,.compare td{padding:16px 18px;text-align:center;border-bottom:1px solid var(--border)}
.compare tr:last-child th,.compare tr:last-child td{border-bottom:0}
.compare tbody th{text-align:start;font-weight:600}
.compare thead th{font-family:var(--font-heading);font-size:1.05rem}
.compare .ours{background:var(--primary-soft)}
.compare thead .ours{color:var(--primary)}
.yes{color:var(--primary);display:inline-flex}.no{color:var(--muted);opacity:.7;display:inline-flex}
.quotes{columns:3 300px;column-gap:22px}
.quote{break-inside:avoid;margin:0 0 22px;display:block}
.quote blockquote{margin:14px 0 20px;font-size:1.04rem;line-height:1.6}
.quote figcaption{display:flex;align-items:center;gap:12px}
.quote figcaption span{display:flex;flex-direction:column;line-height:1.35}
.quote small{color:var(--muted)}
.quote .verified{color:var(--primary);font-weight:600;display:inline-flex;align-items:center;gap:4px}
.avatar{width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none}
.avatar-i{display:grid;place-items:center;background:var(--primary-soft);color:var(--primary);font-weight:800;font-size:.9rem}
.plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:22px;align-items:stretch;max-width:1060px;margin:0 auto}
.plan{position:relative;display:flex;flex-direction:column}
.plan .ticks{margin-bottom:24px;flex:1}
.plan.featured{border:2px solid var(--primary);box-shadow:0 30px 60px -30px var(--primary-shadow)}
.ribbon{position:absolute;top:-13px;left:50%;transform:translateX(-50%);padding:5px 14px;border-radius:999px;background:var(--primary);color:var(--on-primary);font-size:.76rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}
.ribbon.soft{background:var(--accent);color:var(--on-accent)}
.plan-desc{color:var(--muted);font-size:.95rem}
.plan-price b{font-family:var(--font-heading);font-weight:var(--hw);font-size:2.4rem;letter-spacing:-.03em}
.plan-price span{color:var(--muted)}
.plan-save{font-size:.92rem;color:var(--muted);margin:4px 0 18px}
.guarantee{display:flex;gap:28px;align-items:center}
.guarantee h2{font-size:clamp(1.5rem,2.6vw,2rem)}
.guarantee p{color:var(--muted);margin:0}
.guarantee .signature{margin-top:12px;font-style:italic;color:var(--text)}
.seal{flex:none;display:grid;place-items:center;width:96px;height:96px;border-radius:50%;background:var(--grad);color:var(--on-primary);box-shadow:0 0 0 8px var(--primary-soft)}
.order-grid{display:grid;grid-template-columns:.85fr 1.15fr;gap:24px;align-items:start;max-width:1020px;margin:0 auto}
.summary{position:sticky;top:90px}
.sum-product{display:flex;gap:16px;align-items:center;padding-bottom:18px;border-bottom:1px solid var(--border)}
.sum-product .price{margin:4px 0 0}
.sum-product .price-now{font-size:1.25rem}
.sum-thumb{width:76px;height:76px;border-radius:14px;object-fit:cover;flex:none}
.sum-i{display:grid;place-items:center;background:var(--grad);color:var(--on-primary);font-weight:800;font-size:1.8rem}
.sum-lines{margin:16px 0 0}
.sum-lines div{display:flex;justify-content:space-between;padding:7px 0;color:var(--muted)}
.sum-lines dd{margin:0;font-variant-numeric:tabular-nums;color:var(--text);font-weight:600}
.sum-total{border-top:1px solid var(--border);margin-top:6px;padding-top:14px!important;color:var(--text)!important;font-weight:800;font-size:1.15rem}
.sum-total dd{font-size:1.3rem}
.perks{display:grid;gap:8px;margin-top:18px;font-size:.93rem}
.perks li{display:flex;gap:8px;align-items:center}
.perks svg{color:var(--primary)}
.pay-note{display:flex;gap:8px;align-items:center;margin:18px 0 0;padding:12px 14px;border-radius:12px;background:var(--primary-soft);font-size:.9rem;font-weight:600}
.order-form{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.field{display:grid;gap:6px;grid-column:1/-1}
.field-tel,.field-email,.field-number,.field-select,.field-text{grid-column:auto}
.order-form .field:first-child{grid-column:1/-1}
.field label{font-weight:600;font-size:.92rem}
.field label span{color:var(--accent)}
.field input,.field select,.field textarea{width:100%;font:inherit;font-size:1rem;color:var(--text);background:var(--bg);border:1.5px solid var(--border);border-radius:12px;padding:13px 14px;transition:border-color .15s ease,box-shadow .15s ease}
.field input:focus,.field select:focus,.field textarea:focus{outline:0;border-color:var(--primary);box-shadow:0 0 0 4px var(--primary-soft)}
.field .invalid{border-color:#e5484d}
.qty{display:flex;align-items:stretch;border:1.5px solid var(--border);border-radius:12px;overflow:hidden;background:var(--bg)}
.qty input{border:0!important;border-radius:0;text-align:center;box-shadow:none!important;-moz-appearance:textfield}
.qty input::-webkit-outer-spin-button,.qty input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.qty button{width:46px;border:0;background:transparent;color:var(--text);font-size:1.3rem;cursor:pointer}
.qty button:hover{background:var(--primary-soft)}
.order-form .btn,.order-form .form-msg,.order-form .micro{grid-column:1/-1}
.form-msg{margin:0;font-weight:600;min-height:1.2em}
.form-msg.ok{color:var(--primary)}.form-msg.err{color:#e5484d}
.hp{position:absolute;left:-9999px;opacity:0;height:0;width:0}
.faq{display:grid;gap:12px}
.faq details{background:var(--surface);border:1px solid var(--border);border-radius:var(--r-card);padding:0 22px;transition:box-shadow .2s ease}
.faq details[open]{box-shadow:var(--shadow)}
.faq summary{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:20px 0;font-weight:700;font-size:1.05rem;cursor:pointer;list-style:none}
.faq summary::-webkit-details-marker{display:none}
.plus{position:relative;width:22px;height:22px;flex:none;border-radius:50%;background:var(--primary-soft)}
.plus::before,.plus::after{content:"";position:absolute;inset:50% 6px auto;height:2px;margin-top:-1px;background:var(--primary);transition:transform .2s ease}
.plus::after{transform:rotate(90deg)}
details[open] .plus::after{transform:rotate(0)}
.answer p{color:var(--muted);margin:0 0 20px}
.final{padding:clamp(72px,10vw,120px) 0;background:var(--grad);color:var(--on-primary);text-align:center;position:relative;overflow:hidden}
.final::before{content:"";position:absolute;inset:-40% -10% auto auto;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.18),transparent 65%)}
.final-inner{position:relative;max-width:760px}
.final h2{font-size:clamp(2rem,4.2vw,3.2rem)}
.final p{font-size:1.15rem;opacity:.92;margin-bottom:1.6em}
.final .micro{color:inherit;opacity:.8;margin-top:16px}
.footer{padding:56px 0 28px;background:var(--surface);border-top:1px solid var(--border);font-size:.95rem}
.foot-grid{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:28px}
.foot-brand{font-family:var(--font-heading);font-weight:800;font-size:1.25rem;margin-bottom:.4em}
.foot-contact,.foot-links{display:grid;gap:10px;align-content:start}
.foot-contact a,.foot-contact span,.foot-links a{display:flex;align-items:center;gap:8px;color:var(--muted);text-decoration:none}
.foot-contact a:hover,.foot-links a:hover{color:var(--primary)}
.foot-bottom{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-top:40px;padding-top:22px;border-top:1px solid var(--border);color:var(--muted);font-size:.85rem}
.credit a{color:inherit}
.sticky-bar{position:fixed;left:0;right:0;bottom:0;z-index:45;display:none;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:${rgba(t.surface, 0.94)};backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-top:1px solid var(--border);transform:translateY(110%);transition:transform .25s ease}
.sticky-bar div{display:flex;flex-direction:column;line-height:1.25;min-width:0}
.sticky-bar b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.95rem}
.sticky-bar span{color:var(--primary);font-weight:800}
.sticky-bar.show{transform:none}
.wa-float{position:fixed;right:18px;bottom:18px;z-index:46;display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:#25d366;color:#fff;box-shadow:0 14px 30px -10px rgba(37,211,102,.7);transition:transform .2s ease,bottom .25s ease}
.wa-float:hover{transform:scale(1.07)}
.js .reveal{opacity:0;transform:translateY(18px);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.7,.2,1)}
.js .reveal.in{opacity:1;transform:none}
@media (max-width:960px){.nav{display:none}.hero-grid,.split,.order-grid{grid-template-columns:1fr}.split.flip .split-media{order:0}.hero-media{max-width:520px;margin:0 auto;width:100%}.summary{position:static}.foot-grid{grid-template-columns:1fr}}
@media (max-width:760px){body{font-size:16px}.sticky-bar{display:flex}.has-sticky .wa-float{bottom:84px}.chip-a{left:4px}.chip-b{right:4px}.actions .btn{flex:1 1 100%}.order-form{grid-template-columns:1fr}.field-tel,.field-email,.field-number,.field-select,.field-text{grid-column:1/-1}.guarantee{flex-direction:column;text-align:center}.footer{padding-bottom:96px}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{animation:none!important;transition:none!important}.js .reveal{opacity:1;transform:none}}
@media print{.site-header,.sticky-bar,.wa-float,.announce{display:none}}`;
}

// ---------------------------------------------------------------------------
// Client-side behaviour (vanilla JS, ~4 KB, no libraries)
// ---------------------------------------------------------------------------

const CLIENT_JS = `(function(){
var D=document,W=window,data={};try{data=JSON.parse(D.getElementById('os-data').textContent)}catch(e){}
var L=data.labels||{};
function track(name,params){try{if(W.gtag)W.gtag('event',name,params||{});if(W.fbq)W.fbq('trackCustom',name,params||{});if(W.plausible)W.plausible(name);if(W.ttq)W.ttq.track(name)}catch(e){}}
function money(n){try{return new Intl.NumberFormat(data.locale||'en-US',{style:'currency',currency:data.currency||'USD',minimumFractionDigits:n%1?2:0,maximumFractionDigits:n%1?2:0}).format(n)}catch(e){return (data.currency||'')+' '+n}}
/* reveal on scroll */
var els=[].slice.call(D.querySelectorAll('.reveal'));
if('IntersectionObserver' in W){var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}})},{rootMargin:'0px 0px -8% 0px'});els.forEach(function(el){io.observe(el)})}else{els.forEach(function(el){el.classList.add('in')})}
/* countdown */
[].forEach.call(D.querySelectorAll('[data-deadline]'),function(el){var end=+el.getAttribute('data-deadline'),out=el.querySelector('[data-cd]');function tick(){var s=Math.floor((end-Date.now())/1000);if(s<=0){el.style.display='none';return}var d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),x=s%60;out.textContent=(d?d+(L.days||'d')+' ':'')+h+(L.hours||'h')+' '+m+(L.minutes||'m')+' '+x+(L.seconds||'s');setTimeout(tick,1000)}tick()});
/* sticky mobile bar */
var bar=D.getElementById('sticky-bar'),heroCta=D.getElementById('hero-cta'),order=D.getElementById('order');
if(bar&&heroCta&&'IntersectionObserver' in W){D.body.classList.add('has-sticky');var vis={hero:true,order:false};function upd(){var show=!vis.hero&&!vis.order;bar.classList.toggle('show',show);bar.setAttribute('aria-hidden',show?'false':'true')}new IntersectionObserver(function(es){vis.hero=es[0].isIntersecting;upd()}).observe(heroCta);if(order)new IntersectionObserver(function(es){vis.order=es[0].isIntersecting;upd()}).observe(order)}
/* analytics on CTA clicks */
D.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-track]');if(a)track('cta_click',{location:a.getAttribute('data-track')});var p=e.target.closest&&e.target.closest('[data-plan]');if(p){var sel=D.querySelector('#order-form select[name=plan]');if(sel){sel.value=p.getAttribute('data-plan');sel.dispatchEvent(new Event('change',{bubbles:true}))}}});
/* gallery lightbox */
var lb=D.getElementById('lightbox');if(lb&&lb.showModal){var lbi=lb.querySelector('img');[].forEach.call(D.querySelectorAll('.g-item'),function(b){b.addEventListener('click',function(){lbi.src=b.getAttribute('data-full');lbi.alt=b.getAttribute('aria-label')||'';lb.showModal()})});lb.addEventListener('click',function(e){if(e.target===lb||e.target.closest('.lb-close'))lb.close()})}
/* lite YouTube */
[].forEach.call(D.querySelectorAll('[data-yt]'),function(b){b.addEventListener('click',function(){var f=D.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+b.getAttribute('data-yt')+'?autoplay=1&rel=0';f.allow='accelerometer;autoplay;encrypted-media;gyroscope;picture-in-picture';f.allowFullscreen=true;f.title=L.playVideo||'Video';b.replaceWith(f);track('video_play')})});
/* order form */
var form=D.getElementById('order-form');if(!form)return;
var msg=form.querySelector('.form-msg'),btn=form.querySelector('button[type=submit]');
function unitPrice(){var sel=form.querySelector('select[name=plan]');if(sel&&data.plans){for(var i=0;i<data.plans.length;i++){if(data.plans[i].name===sel.value&&data.plans[i].price!=null)return data.plans[i].price}}return data.price||0}
function qty(){var q=form.querySelector('input[name=quantity]');var n=q?parseInt(q.value,10):1;return n>0?n:1}
function totals(){var sub=unitPrice()*qty(),ship=data.shipping||0;var s=D.querySelector('[data-subtotal]'),t=D.querySelector('[data-total]');if(s)s.textContent=money(sub);if(t)t.textContent=money(sub+ship);return{sub:sub,ship:ship,total:sub+ship}}
form.addEventListener('input',totals);form.addEventListener('change',totals);totals();
[].forEach.call(form.querySelectorAll('[data-step]'),function(b){b.addEventListener('click',function(){var i=b.parentNode.querySelector('input');var v=(parseInt(i.value,10)||1)+(+b.getAttribute('data-step'));i.value=Math.max(1,Math.min(+i.max||99,v));totals()})});
function say(text,ok){msg.textContent=text;msg.className='form-msg '+(ok?'ok':'err')}
form.addEventListener('submit',function(e){e.preventDefault();if(form._gotcha&&form._gotcha.value)return;var bad=null;[].forEach.call(form.querySelectorAll('[required]'),function(f){var invalid=!f.value.trim()||(f.type==='email'&&!/^\\S+@\\S+\\.\\S+$/.test(f.value))||(f.type==='tel'&&f.value.replace(/\\D/g,'').length<6);f.classList.toggle('invalid',invalid);if(invalid&&!bad)bad=f});if(bad){bad.focus();say((L.required||'Please fill in')+': '+(bad.labels&&bad.labels[0]?bad.labels[0].textContent.replace('*','').trim():bad.name),false);return}
var t=totals(),fd=new FormData(form);fd.delete('_gotcha');var lines=[];fd.forEach(function(v,k){if(String(v).trim()){var lab=form.querySelector('label[for=\"f-'+k+'\"]');lines.push((lab?lab.textContent.replace('*','').trim():k)+': '+v)}});
lines.unshift((L.newOrder||'New order')+' — '+data.product);lines.push((L.total||'Total')+': '+money(t.total));var text=lines.join('\\n');
track('order_submit',{value:t.total,currency:data.currency});try{if(W.fbq)W.fbq('track','Lead',{value:t.total,currency:data.currency})}catch(x){}
var action=form.getAttribute('data-action');
if(action==='whatsapp'&&data.whatsapp){W.open('https://wa.me/'+data.whatsapp+'?text='+encodeURIComponent(text),'_blank');say(L.orderSuccess,true);return}
if(action==='email'&&data.email){W.location.href='mailto:'+data.email+'?subject='+encodeURIComponent((L.newOrder||'New order')+': '+data.product)+'&body='+encodeURIComponent(text);say(L.orderSuccess,true);return}
if(!form.action){say(L.orderError,false);return}
fd.append('product',data.product);fd.append('total',money(t.total));fd.append('_subject',(L.newOrder||'New order')+': '+data.product);
btn.disabled=true;var old=btn.innerHTML;btn.textContent=L.sending||'Sending…';
fetch(form.action,{method:'POST',body:fd,headers:{Accept:'application/json'}}).then(function(r){if(!r.ok)throw new Error(r.status);form.reset();totals();say(L.orderSuccess,true);if(data.redirect)W.location.href=data.redirect}).catch(function(){say(L.orderError,false)}).then(function(){btn.disabled=false;btn.innerHTML=old})});
})();`;

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

const SECTION_RENDERERS = {
  hero: (c, cta) => renderHero(c, cta),
  trust: (c) => renderTrust(c),
  problem: (c) => renderProblem(c),
  features: (c) => renderFeatures(c),
  highlights: (c) => renderHighlights(c),
  video: (c) => renderVideo(c),
  gallery: (c) => renderGallery(c),
  steps: (c) => renderSteps(c),
  comparison: (c) => renderComparison(c),
  testimonials: (c) => renderTestimonials(c),
  pricing: (c, cta) => renderPricing(c, cta),
  guarantee: (c) => renderGuarantee(c),
  order: (c) => renderOrder(c),
  faq: (c) => renderFaq(c),
  finalCta: (c, cta) => renderFinalCta(c, cta),
};

export const SECTION_NAMES = Object.keys(SECTION_RENDERERS);

/**
 * Render a complete, self-contained landing page.
 * @param {object} input - the product.json config
 * @param {object} [options]
 * @param {boolean} [options.preview] - skip analytics & custom code (used by the builder preview)
 * @returns {string} HTML document
 */
export function renderPage(input, options = {}) {
  const c = normalizeConfig(input);
  const t = resolveTheme(c.theme);
  const cta = resolveCta(c);
  const L = c.labels;
  const p = c.product;

  const rendered = [];
  const present = new Set();
  for (const name of c.sections) {
    const fn = SECTION_RENDERERS[name];
    if (!fn) continue;
    const html = fn(c, cta);
    if (html) {
      rendered.push(html);
      present.add(name);
    }
  }

  const title = c.seo.title || `${p.name}${p.tagline ? ` — ${p.tagline}` : ''} | ${c.business.name}`;
  const description = c.seo.description || p.description || (c.hero && c.hero.subheadline) || '';
  const ogImage = absoluteUrl(c.seo.image || (c.hero && c.hero.image) || imageSrc(p.images[0]), c.seo.url);
  const canonical = safeUrl(c.seo.url);
  const fonts = googleFontsHref(t);
  const plans = asArray(c.pricing && c.pricing.plans).map((pl) => ({ name: pl.name, price: Number.isFinite(toNumber(pl.price)) ? toNumber(pl.price) : null }));
  const clientData = {
    product: p.name,
    price: Number.isFinite(toNumber(p.price)) ? toNumber(p.price) : 0,
    currency: p.currency,
    locale: c.seo.locale,
    shipping: c.order && Number.isFinite(toNumber(c.order.shipping)) ? toNumber(c.order.shipping) : 0,
    plans,
    whatsapp: digitsOnly((c.order && c.order.whatsapp) || c.business.whatsapp),
    email: (c.order && c.order.email) || c.business.email || '',
    redirect: c.order ? safeUrl(c.order.redirect) : '',
    labels: {
      days: L.days, hours: L.hours, minutes: L.minutes, seconds: L.seconds, playVideo: L.playVideo,
      orderSuccess: (c.order && c.order.successMessage) || L.orderSuccess, orderError: L.orderError,
      sending: L.sending, total: L.total, newOrder: L.newOrder, required: L.requiredField,
    },
  };

  const head = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    `<title>${esc(title)}</title>`,
    description && `<meta name="description" content="${esc(description)}">`,
    canonical && `<link rel="canonical" href="${esc(canonical)}">`,
    `<meta name="theme-color" content="${esc(t.primary)}">`,
    '<meta property="og:type" content="product">',
    `<meta property="og:title" content="${esc(c.seo.title || p.name)}">`,
    description && `<meta property="og:description" content="${esc(description)}">`,
    canonical && `<meta property="og:url" content="${esc(canonical)}">`,
    ogImage && `<meta property="og:image" content="${esc(ogImage)}">`,
    `<meta property="og:site_name" content="${esc(c.business.name)}">`,
    `<meta name="twitter:card" content="${ogImage ? 'summary_large_image' : 'summary'}">`,
    `<meta name="generator" content="OneShot Landing ${VERSION}">`,
    faviconTag(c, t),
    fonts && '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    fonts && `<link rel="stylesheet" href="${esc(fonts)}">`,
    `<style>${buildCss(t)}</style>`,
    structuredData(c),
    !options.preview && analyticsTags(c),
    !options.preview && typeof c.headHtml === 'string' && c.headHtml,
  ].filter(Boolean).join('\n');

  return `<!doctype html>
<html lang="${esc(c.seo.lang)}" dir="${esc(c.seo.dir)}">
<head>
<script>document.documentElement.className+=' js'</script>
${head}
</head>
<body>
<a class="sr skip" href="#main">Skip to content</a>
${renderAnnouncement(c)}
${renderHeader(c, cta, present)}
<main id="main">
${rendered.join('\n')}
</main>
${renderFooter(c)}
${renderStickyBar(c, cta)}
${renderWhatsappFloat(c)}
<script type="application/json" id="os-data">${jsonForScript(clientData)}</script>
<script>${CLIENT_JS}</script>
${!options.preview && typeof c.bodyHtml === 'string' ? c.bodyHtml : ''}
</body>
</html>
`;
}
