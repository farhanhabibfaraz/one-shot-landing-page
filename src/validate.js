import { isPlainObject, isHexColor, safeUrl, toNumber, digitsOnly, asArray, youtubeId } from './utils.js';
import { THEMES, FONT_PAIRS, RADII } from './themes.js';
import { DEFAULT_SECTION_ORDER, DEFAULT_LABELS } from './render.js';

const CTA_TYPES = ['link', 'whatsapp', 'form', 'phone', 'email', 'messenger', 'none'];
const ORDER_ACTIONS = ['whatsapp', 'endpoint', 'email'];
const AVAILABILITY = ['InStock', 'OutOfStock', 'PreOrder', 'BackOrder', 'LimitedAvailability', 'OnlineOnly', 'SoldOut'];
const KNOWN_TOP_LEVEL = new Set([
  '$schema', 'business', 'product', 'theme', 'seo', 'cta', 'announcement', 'hero', 'trust', 'problem',
  'features', 'highlights', 'video', 'gallery', 'steps', 'comparison', 'testimonials', 'pricing', 'guarantee',
  'order', 'faq', 'finalCta', 'footer', 'analytics', 'labels', 'sections', 'stickyBar', 'floatingWhatsapp',
  'headHtml', 'bodyHtml', 'locale',
]);

/**
 * Validate a product.json config.
 * Errors stop a build. Warnings are friendly suggestions to improve conversions.
 * @returns {{ valid: boolean, errors: string[], warnings: string[] }}
 */
export function validateConfig(cfg) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const warn = (m) => warnings.push(m);

  if (!isPlainObject(cfg)) {
    return { valid: false, errors: ['The config must be a JSON object, e.g. { "business": {...}, "product": {...} }.'], warnings };
  }

  for (const key of Object.keys(cfg)) {
    if (!KNOWN_TOP_LEVEL.has(key)) warn(`Unknown top-level key "${key}" will be ignored (check for typos).`);
  }

  const checkUrl = (value, where, { allowData = false } = {}) => {
    if (value === undefined || value === null || value === '') return;
    if (typeof value !== 'string' || !safeUrl(value, { allowData })) err(`${where} is not a valid/safe URL: ${JSON.stringify(value)}`);
  };

  // business ---------------------------------------------------------------
  const b = cfg.business;
  if (!isPlainObject(b)) err('"business" is required, e.g. "business": { "name": "Acme Candles" }.');
  else {
    if (!b.name || typeof b.name !== 'string') err('business.name is required.');
    checkUrl(b.logo, 'business.logo', { allowData: true });
    if (b.whatsapp !== undefined && b.whatsapp !== '') {
      const d = digitsOnly(b.whatsapp);
      if (d.length < 8 || d.length > 15) err('business.whatsapp must be a full international number with country code, e.g. "+8801712345678".');
    }
    if (b.email && !/^\S+@\S+\.\S+$/.test(b.email)) err('business.email does not look like an email address.');
    if (b.socials !== undefined) {
      if (!isPlainObject(b.socials)) err('business.socials must be an object like { "instagram": "https://..." }.');
      else Object.entries(b.socials).forEach(([k, v]) => checkUrl(v, `business.socials.${k}`));
    }
  }

  // product ----------------------------------------------------------------
  const p = cfg.product;
  if (!isPlainObject(p)) err('"product" is required, e.g. "product": { "name": "Lavender Candle", "price": 24 }.');
  else {
    if (!p.name || typeof p.name !== 'string') err('product.name is required.');
    if (p.price === undefined || p.price === '') warn('product.price is missing — the price block will be hidden.');
    else if (!(toNumber(p.price) >= 0)) err(`product.price must be a number, got ${JSON.stringify(p.price)}.`);
    if (p.compareAtPrice !== undefined && p.compareAtPrice !== '' && p.compareAtPrice !== null) {
      const cap = toNumber(p.compareAtPrice);
      if (!(cap >= 0)) err('product.compareAtPrice must be a number.');
      else if (cap <= toNumber(p.price)) warn('product.compareAtPrice should be higher than product.price, otherwise no discount is shown.');
    }
    if (p.currency !== undefined && !/^[A-Za-z]{3}$/.test(String(p.currency))) err('product.currency must be a 3-letter ISO code like "USD", "EUR", "BDT", "INR", "GBP".');
    if (p.availability && !AVAILABILITY.includes(p.availability)) warn(`product.availability should be one of: ${AVAILABILITY.join(', ')}.`);
    asArray(p.images).forEach((im, i) => checkUrl(typeof im === 'string' ? im : im && im.src, `product.images[${i}]`, { allowData: true }));
    if (p.rating !== undefined) {
      const r = p.rating;
      if (!isPlainObject(r) || !(Number(r.value) > 0 && Number(r.value) <= 5)) err('product.rating must look like { "value": 4.8, "count": 312 } with value between 0 and 5.');
    }
  }

  // theme -----------------------------------------------------------------
  const t = cfg.theme;
  if (t !== undefined) {
    if (!isPlainObject(t)) err('"theme" must be an object.');
    else {
      if (t.preset && !THEMES[t.preset]) err(`theme.preset "${t.preset}" does not exist. Use one of: ${Object.keys(THEMES).join(', ')}.`);
      if (t.font && !FONT_PAIRS[t.font]) err(`theme.font "${t.font}" does not exist. Use one of: ${Object.keys(FONT_PAIRS).join(', ')}.`);
      if (t.radius && !RADII[t.radius]) err(`theme.radius must be one of: ${Object.keys(RADII).join(', ')}.`);
      ['primary', 'accent', 'background', 'text'].forEach((k) => {
        if (t[k] !== undefined && t[k] !== '' && !isHexColor(t[k])) err(`theme.${k} must be a hex color like "#16a34a".`);
      });
    }
  }

  // cta -------------------------------------------------------------------
  const cta = cfg.cta;
  if (cta !== undefined) {
    if (!isPlainObject(cta)) err('"cta" must be an object.');
    else {
      if (cta.type && !CTA_TYPES.includes(cta.type)) err(`cta.type must be one of: ${CTA_TYPES.join(', ')}.`);
      if ((cta.type === 'link' || cta.type === 'messenger') && !cta.url) err(`cta.type "${cta.type}" needs cta.url (your checkout / payment link).`);
      if (cta.type === 'whatsapp' && !cta.whatsapp && !(b && b.whatsapp)) err('cta.type "whatsapp" needs business.whatsapp (or cta.whatsapp).');
      if (cta.type === 'email' && !cta.email && !(b && b.email)) err('cta.type "email" needs business.email (or cta.email).');
      if (cta.type === 'phone' && !cta.phone && !(b && b.phone)) err('cta.type "phone" needs business.phone (or cta.phone).');
      if (cta.type === 'form' && !isPlainObject(cfg.order)) err('cta.type "form" needs an "order" section.');
      checkUrl(cta.url, 'cta.url');
      if (cta.text && cta.text.length > 32) warn('cta.text is long — short buttons ("Order now", "Get yours") convert better.');
    }
  } else if (!isPlainObject(cfg.order) && !(b && (b.whatsapp || b.email))) {
    warn('No call-to-action configured. Add "cta": { "type": "link", "url": "..." } or business.whatsapp so visitors can buy.');
  }

  // hero ------------------------------------------------------------------
  const h = cfg.hero;
  if (h !== undefined && !isPlainObject(h)) err('"hero" must be an object.');
  if (isPlainObject(h)) {
    checkUrl(h.image, 'hero.image', { allowData: true });
    if (h.headline && h.headline.length > 90) warn('hero.headline is longer than 90 characters — shorter headlines are easier to read.');
    if (h.bullets !== undefined && !Array.isArray(h.bullets)) err('hero.bullets must be an array of strings.');
  }
  const hasImage = (isPlainObject(h) && h.image) || (isPlainObject(p) && asArray(p.images).length);
  if (!hasImage) warn('No product photo (hero.image or product.images). Pages with real photos convert much better.');

  // announcement ------------------------------------------------------------
  const a = cfg.announcement;
  if (isPlainObject(a) && a.countdownTo) {
    const ts = Date.parse(a.countdownTo);
    if (!Number.isFinite(ts)) err('announcement.countdownTo must be a date like "2026-12-31T23:59:00+06:00".');
    else if (ts < Date.now()) warn('announcement.countdownTo is in the past — the countdown will be hidden.');
  }

  // list sections -------------------------------------------------------------
  const listCheck = (key, itemKey, required) => {
    const s = cfg[key];
    if (s === undefined) return;
    if (!isPlainObject(s)) { err(`"${key}" must be an object.`); return; }
    if (s[itemKey] === undefined) return;
    if (!Array.isArray(s[itemKey])) { err(`${key}.${itemKey} must be an array.`); return; }
    s[itemKey].forEach((it, i) => {
      required.forEach((field) => {
        if (!isPlainObject(it) || it[field] === undefined || it[field] === '') err(`${key}.${itemKey}[${i}] is missing "${field}".`);
      });
    });
  };
  listCheck('features', 'items', ['title']);
  listCheck('highlights', 'items', ['title']);
  listCheck('steps', 'items', ['title']);
  listCheck('testimonials', 'items', ['quote', 'name']);
  listCheck('pricing', 'plans', ['name', 'price']);
  listCheck('faq', 'items', ['q', 'a']);
  listCheck('comparison', 'rows', ['label']);
  if (isPlainObject(cfg.problem) && cfg.problem.points !== undefined && !Array.isArray(cfg.problem.points)) err('problem.points must be an array of strings.');

  if (isPlainObject(cfg.testimonials)) {
    asArray(cfg.testimonials.items).forEach((q, i) => {
      if (isPlainObject(q) && /placeholder|lorem|\[.*\]/i.test(`${q.quote} ${q.name}`)) warn(`testimonials.items[${i}] looks like placeholder text. Only publish real customer reviews.`);
      if (isPlainObject(q) && q.rating !== undefined && !(Number(q.rating) >= 1 && Number(q.rating) <= 5)) err(`testimonials.items[${i}].rating must be between 1 and 5.`);
    });
  }
  if (isPlainObject(cfg.pricing)) {
    asArray(cfg.pricing.plans).forEach((pl, i) => {
      if (isPlainObject(pl) && pl.price !== undefined && !(toNumber(pl.price) >= 0)) err(`pricing.plans[${i}].price must be a number.`);
      if (isPlainObject(pl)) checkUrl(pl.url, `pricing.plans[${i}].url`);
    });
  }
  if (isPlainObject(cfg.gallery)) asArray(cfg.gallery.images).forEach((im, i) => checkUrl(typeof im === 'string' ? im : im && im.src, `gallery.images[${i}]`, { allowData: true }));
  if (isPlainObject(cfg.video) && !youtubeId(cfg.video.youtube || cfg.video.url || '') && !cfg.video.src) err('video needs "youtube" (URL or id) or "src" (an .mp4 URL).');

  // order form ---------------------------------------------------------------
  const o = cfg.order;
  if (o !== undefined) {
    if (!isPlainObject(o)) err('"order" must be an object.');
    else {
      const action = o.action || (o.endpoint ? 'endpoint' : b && b.whatsapp ? 'whatsapp' : 'email');
      if (o.action && !ORDER_ACTIONS.includes(o.action)) err(`order.action must be one of: ${ORDER_ACTIONS.join(', ')}.`);
      if (action === 'endpoint') {
        if (!o.endpoint) err('order.action "endpoint" needs order.endpoint (e.g. your Formspree URL).');
        else if (!/^https:\/\//i.test(o.endpoint)) err('order.endpoint must start with https://');
      }
      if (action === 'whatsapp' && !o.whatsapp && !(b && b.whatsapp)) err('order.action "whatsapp" needs business.whatsapp.');
      if (action === 'email' && !o.email && !(b && b.email)) err('The order form needs order.endpoint, business.whatsapp or business.email to deliver orders.');
      if (o.shipping !== undefined && !(toNumber(o.shipping) >= 0)) err('order.shipping must be a number (0 for free delivery).');
      if (o.fields !== undefined && !Array.isArray(o.fields)) err('order.fields must be an array, e.g. ["name", "phone", "address", "quantity"].');
      checkUrl(o.redirect, 'order.redirect');
    }
  }

  // seo -----------------------------------------------------------------------
  const seo = cfg.seo;
  if (seo !== undefined && !isPlainObject(seo)) err('"seo" must be an object.');
  if (isPlainObject(seo)) {
    checkUrl(seo.url, 'seo.url');
    checkUrl(seo.image, 'seo.image');
    if (seo.title && seo.title.length > 65) warn('seo.title is over 65 characters; Google may cut it off.');
    if (seo.description && seo.description.length > 165) warn('seo.description is over 165 characters; Google may cut it off.');
  }
  if (!(isPlainObject(seo) && seo.description)) warn('Add seo.description (one or two sentences) for better Google results and link previews.');
  if (!(isPlainObject(seo) && seo.url)) warn('Add seo.url (your final page address) so social share images work.');

  // misc ----------------------------------------------------------------------
  if (cfg.sections !== undefined) {
    if (!Array.isArray(cfg.sections)) err('"sections" must be an array of section names.');
    else cfg.sections.forEach((s) => { if (!DEFAULT_SECTION_ORDER.includes(s)) err(`Unknown section "${s}". Valid: ${DEFAULT_SECTION_ORDER.join(', ')}.`); });
  }
  if (cfg.labels !== undefined) {
    if (!isPlainObject(cfg.labels)) err('"labels" must be an object.');
    else Object.keys(cfg.labels).forEach((k) => { if (!(k in DEFAULT_LABELS)) warn(`labels.${k} is not a known label.`); });
  }
  if (isPlainObject(cfg.analytics)) {
    const an = cfg.analytics;
    if (an.ga4 && !/^G-[A-Z0-9]{4,}$/i.test(an.ga4)) err('analytics.ga4 must look like "G-XXXXXXXXXX".');
    if (an.metaPixel && !/^\d{6,20}$/.test(String(an.metaPixel))) err('analytics.metaPixel must be the numeric Pixel ID.');
  }

  const size = JSON.stringify(cfg).length;
  if (size > 2_500_000) warn(`The config is ${(size / 1e6).toFixed(1)} MB — embedded images make the page slow. Prefer hosted image URLs.`);

  return { valid: errors.length === 0, errors, warnings };
}
