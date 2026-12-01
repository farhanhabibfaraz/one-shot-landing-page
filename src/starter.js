import { asArray, toNumber, digitsOnly } from './utils.js';

const FEATURE_ICONS = ['sparkle', 'shield', 'heart', 'bolt', 'leaf', 'award'];

function list(value) {
  if (Array.isArray(value)) return value.map((x) => String(x).trim()).filter(Boolean);
  return String(value || '')
    .split(/\r?\n|;|,(?=\s*[A-Z0-9])/)
    .map((x) => x.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter(Boolean);
}

function splitBenefit(text) {
  // "Lasts 40 hours - slow-burning soy wax" → title + text
  const m = String(text).match(/^(.{3,60}?)\s*(?:[-–—:|]\s+)(.+)$/);
  if (m) return { title: m[1].trim(), text: m[2].trim() };
  return { title: text, text: '' };
}

/**
 * Build a complete, sensible product.json from a handful of answers —
 * no AI needed. Used by the CLI wizard (`oneshot new`) and the web builder.
 *
 * Only facts the owner gives are used. Nothing is invented: no fake reviews,
 * no fake numbers. Sections without real content are simply left out.
 */
export function createStarterConfig(answers = {}) {
  const a = { ...answers };
  const businessName = (a.businessName || 'My Business').trim();
  const productName = (a.productName || 'My Product').trim();
  const benefits = list(a.benefits).slice(0, 6);
  const reviews = asArray(a.reviews).filter((r) => r && r.quote && r.name);
  const method = a.orderMethod || (a.checkoutUrl ? 'link' : a.whatsapp ? 'whatsapp' : 'form');
  const price = toNumber(a.price);
  const compareAt = toNumber(a.compareAtPrice);
  const audience = (a.audience || '').trim();

  const cfg = {
    $schema: 'https://raw.githubusercontent.com/farhanhabibfaraz/one-shot-landing-page/main/schema/product.schema.json',
    business: {
      name: businessName,
      ...(a.whatsapp ? { whatsapp: `+${digitsOnly(a.whatsapp)}` } : {}),
      ...(a.email ? { email: a.email.trim() } : {}),
      ...(a.phone ? { phone: a.phone.trim() } : {}),
      ...(a.address ? { address: a.address.trim() } : {}),
    },
    product: {
      name: productName,
      ...(a.pitch ? { tagline: a.pitch.trim() } : {}),
      ...(a.description ? { description: a.description.trim() } : {}),
      ...(Number.isFinite(price) ? { price } : {}),
      ...(Number.isFinite(compareAt) && compareAt > price ? { compareAtPrice: compareAt } : {}),
      currency: (a.currency || 'USD').toUpperCase(),
      ...(a.imageUrl ? { images: [a.imageUrl.trim()] } : {}),
    },
    theme: {
      preset: a.theme || 'fresh',
      ...(a.font ? { font: a.font } : {}),
      ...(a.primary ? { primary: a.primary } : {}),
      radius: a.radius || 'round',
    },
    seo: {
      title: `${productName} | ${businessName}`.slice(0, 65),
      description: (a.description || a.pitch || `${productName} by ${businessName}.`).slice(0, 160),
      ...(a.url ? { url: a.url } : {}),
    },
    cta: {
      type: method,
      text: method === 'whatsapp' ? 'Order on WhatsApp' : 'Order now',
      ...(method === 'link' && a.checkoutUrl ? { url: a.checkoutUrl.trim() } : {}),
    },
    hero: {
      ...(a.eyebrow ? { eyebrow: a.eyebrow } : audience ? { eyebrow: `Made for ${audience}` } : {}),
      headline: a.pitch || productName,
      subheadline: a.description || `${productName} from ${businessName}${audience ? `, made for ${audience}` : ''}. Easy to order and delivered to your door.`,
      ...(benefits.length ? { bullets: benefits.slice(0, 3).map((x) => splitBenefit(x).title) } : {}),
      ...(a.deliveryNote ? { note: a.deliveryNote } : {}),
      ...(a.emoji ? { emoji: a.emoji } : {}),
    },
  };

  if (a.deliveryNote || a.guaranteeDays || method === 'form') {
    cfg.trust = {
      badges: [
        a.deliveryNote && { icon: 'truck', text: a.deliveryNote },
        method === 'link' ? { icon: 'lock', text: 'Secure checkout' } : { icon: 'cash', text: 'Pay on delivery available' },
        a.guaranteeDays && { icon: 'refresh', text: `${a.guaranteeDays}-day guarantee` },
        (a.whatsapp || a.phone) && { icon: 'chat', text: 'Real humans, fast replies' },
      ].filter(Boolean),
    };
  }

  if (benefits.length) {
    cfg.features = {
      eyebrow: 'Why customers choose us',
      title: `Why you will love ${productName}`,
      items: benefits.map((x, i) => {
        const { title, text } = splitBenefit(x);
        return { icon: FEATURE_ICONS[i % FEATURE_ICONS.length], title, text };
      }),
    };
  }

  const stepsByMethod = {
    link: [
      { title: 'Click "Order now"', text: 'Choose your option and go to our secure checkout.' },
      { title: 'Pay safely', text: 'Pay with card or your preferred method. You get an instant confirmation.' },
      { title: 'Enjoy', text: a.deliveryNote || 'We pack your order with care and send it your way.' },
    ],
    whatsapp: [
      { title: 'Message us on WhatsApp', text: 'Tap the button — your order message is pre-filled.' },
      { title: 'Confirm your details', text: 'Tell us your address and we confirm price and delivery time.' },
      { title: 'Receive & enjoy', text: a.deliveryNote || 'We deliver to your door.' },
    ],
    form: [
      { title: 'Fill in the short form', text: 'It takes less than a minute. No account needed.' },
      { title: 'We confirm your order', text: 'We contact you to confirm the details and delivery time.' },
      { title: 'Receive & pay', text: a.deliveryNote || 'Get it at your door.' },
    ],
    email: [
      { title: 'Send us an email', text: 'Tap the button — the subject line is already filled in.' },
      { title: 'We reply quickly', text: 'We confirm price, payment and delivery time.' },
      { title: 'Receive & enjoy', text: a.deliveryNote || 'We deliver to your door.' },
    ],
  };
  cfg.steps = { title: 'How to order', items: stepsByMethod[method] || stepsByMethod.form };

  if (reviews.length) {
    cfg.testimonials = { title: 'What customers say', items: reviews };
  }

  if (a.guaranteeDays) {
    cfg.guarantee = {
      title: `${a.guaranteeDays}-day happiness guarantee`,
      text: a.guaranteeText || `If you are not happy with ${productName}, contact us within ${a.guaranteeDays} days and we will make it right.`,
    };
  }

  if (method === 'form') {
    cfg.order = {
      title: 'Place your order',
      subtitle: 'Fill in your details and we will confirm your order shortly.',
      action: a.whatsapp ? 'whatsapp' : a.formEndpoint ? 'endpoint' : 'email',
      ...(a.formEndpoint ? { endpoint: a.formEndpoint } : {}),
      fields: ['name', 'phone', 'address', 'quantity', 'note'],
      ...(Number.isFinite(toNumber(a.shipping)) ? { shipping: toNumber(a.shipping) } : {}),
      paymentNote: a.paymentNote || 'Cash on delivery available.',
    };
  }

  const faqs = [];
  if (a.deliveryNote) faqs.push({ q: 'How long does delivery take?', a: a.deliveryNote });
  if (method === 'form') faqs.push({ q: 'How do I pay?', a: a.paymentNote || 'You can pay cash on delivery. We confirm the total before sending your order.' });
  if (method === 'link') faqs.push({ q: 'Is payment secure?', a: 'Yes. Payments are processed by a trusted, encrypted checkout. We never see your card details.' });
  if (a.guaranteeDays) faqs.push({ q: 'What if I do not like it?', a: `Contact us within ${a.guaranteeDays} days and we will make it right.` });
  if (a.whatsapp || a.email || a.phone) {
    faqs.push({ q: 'I have another question. How can I reach you?', a: [a.whatsapp && `WhatsApp: ${a.whatsapp}`, a.phone && `Phone: ${a.phone}`, a.email && `Email: ${a.email}`].filter(Boolean).join(' · ') });
  }
  asArray(a.faq).forEach((x) => x && x.q && x.a && faqs.push(x));
  if (faqs.length) cfg.faq = { items: faqs };

  cfg.finalCta = {
    headline: `Ready to get your ${productName}?`,
    subheadline: a.closing || (a.deliveryNote ? a.deliveryNote : `Order today from ${businessName}.`),
  };
  cfg.footer = { text: a.footerText || `${businessName} — thank you for supporting a small business.` };
  return cfg;
}
