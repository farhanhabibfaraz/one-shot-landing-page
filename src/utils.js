// Small, dependency-free helpers shared by the renderer, the validator and the
// browser builder. Everything here must work in Node.js AND in the browser.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** HTML-escape any value. `null`/`undefined` become an empty string. */
export function esc(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

/**
 * Escape text, then allow a tiny, safe subset of formatting:
 *   **bold**, *italic*, and line breaks.
 */
export function rich(value) {
  return esc(value)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/\r?\n/g, '<br>');
}

const SAFE_SCHEME = /^(https?:|mailto:|tel:|sms:)/i;
const SAFE_DATA_IMAGE = /^data:image\/(png|jpe?g|gif|webp|avif|svg\+xml);base64,[a-z0-9+/=\s]+$/i;

/**
 * Return the URL if it is safe to put in an href/src attribute, otherwise ''.
 * Allows http(s), mailto, tel, sms, in-page anchors, relative paths and
 * (optionally) base64 image data URLs. Blocks javascript:, vbscript:, etc.
 */
export function safeUrl(url, { allowData = false } = {}) {
  if (typeof url !== 'string') return '';
  const u = url.trim();
  if (!u) return '';
  if (SAFE_SCHEME.test(u)) return u;
  if (allowData && SAFE_DATA_IMAGE.test(u)) return u;
  if (u.startsWith('#') || u.startsWith('/') || u.startsWith('./') || u.startsWith('../')) return u;
  // Relative path such as "assets/photo.jpg": no scheme before the first slash.
  const colon = u.indexOf(':');
  const slash = u.indexOf('/');
  if (colon === -1 || (slash !== -1 && slash < colon)) return u;
  return '';
}

/** True when the string is a relative file path (an asset next to the config). */
export function isRelativeAsset(url) {
  if (typeof url !== 'string' || !url.trim()) return false;
  const u = url.trim();
  if (u.startsWith('#') || u.startsWith('/') || u.startsWith('data:')) return false;
  return !/^[a-z][a-z0-9+.-]*:/i.test(u);
}

/** Parse a price that may be a number or a string like "1,299.00". */
export function toNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
  if (typeof value !== 'string') return NaN;
  const cleaned = value.replace(/[^0-9.,-]/g, '');
  if (!cleaned) return NaN;
  // "1.299,00" (EU) vs "1,299.00" (US): treat the last separator as decimal.
  const lastComma = cleaned.lastIndexOf(',');
  const lastDot = cleaned.lastIndexOf('.');
  let normalized = cleaned;
  if (lastComma > lastDot) normalized = cleaned.replace(/\./g, '').replace(',', '.');
  else normalized = cleaned.replace(/,/g, '');
  const n = Number(normalized);
  return Number.isFinite(n) ? n : NaN;
}

/** Format money with Intl; falls back gracefully for unknown currencies. */
export function formatMoney(amount, currency = 'USD', locale = 'en-US') {
  const n = toNumber(amount);
  if (Number.isNaN(n)) return amount == null ? '' : String(amount);
  const whole = Number.isInteger(n);
  try {
    return new Intl.NumberFormat(locale || 'en-US', {
      style: 'currency',
      currency: (currency || 'USD').toUpperCase(),
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    }).format(n);
  } catch {
    return `${(currency || '').toUpperCase()} ${n.toLocaleString('en-US')}`.trim();
  }
}

/** Percentage saved between a compare-at price and the real price. */
export function percentOff(price, compareAt) {
  const p = toNumber(price);
  const c = toNumber(compareAt);
  if (!(c > 0) || !(p >= 0) || p >= c) return 0;
  return Math.round(((c - p) / c) * 100);
}

export function isHexColor(value) {
  return typeof value === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim());
}

export function hexToRgb(hex) {
  let h = String(hex).trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function channelToHex(v) {
  return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
}

export function rgbToHex({ r, g, b }) {
  return `#${channelToHex(r)}${channelToHex(g)}${channelToHex(b)}`;
}

/** Mix two hex colors. weight = share of `a` (0..1). */
export function mixColors(a, b, weight = 0.5) {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return rgbToHex({
    r: x.r * weight + y.r * (1 - weight),
    g: x.g * weight + y.g * (1 - weight),
    b: x.b * weight + y.b * (1 - weight),
  });
}

export function rgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** WCAG relative luminance. */
export function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

export function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Pick white or near-black text, whichever reads better on `bg`. */
export function readableOn(bg) {
  return contrastRatio(bg, '#ffffff') >= contrastRatio(bg, '#111111') ? '#ffffff' : '#111111';
}

export function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/** Keep only digits — WhatsApp wants the full international number, no "+". */
export function digitsOnly(value) {
  return String(value || '').replace(/\D/g, '');
}

export function whatsappLink(number, message = '') {
  const n = digitsOnly(number);
  if (!n) return '';
  return `https://wa.me/${n}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

/** Accepts a YouTube URL or a bare video id and returns the id. */
export function youtubeId(value) {
  if (typeof value !== 'string') return '';
  const v = value.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
  const m = v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : '';
}

export function initials(name) {
  return String(name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export function asArray(value) {
  if (Array.isArray(value)) return value;
  if (value === null || value === undefined || value === '') return [];
  return [value];
}

export function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Deep merge for plain objects (arrays are replaced, not merged). */
export function deepMerge(base, override) {
  if (!isPlainObject(base)) return override === undefined ? base : override;
  const out = { ...base };
  if (!isPlainObject(override)) return out;
  for (const [key, val] of Object.entries(override)) {
    out[key] = isPlainObject(val) && isPlainObject(base[key]) ? deepMerge(base[key], val) : val;
  }
  return out;
}

/** Pull the first JSON object out of an AI chat answer (handles ``` fences and chatter). */
export function extractJson(text) {
  if (isPlainObject(text)) return text;
  const raw = String(text || '').trim();
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : raw;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('No JSON object found in the text.');
  const slice = candidate.slice(start, end + 1);
  try {
    return JSON.parse(slice);
  } catch (err) {
    // Common AI mistakes: trailing commas and smart quotes.
    const repaired = slice
      .replace(/[“”]/g, '"')
      .replace(/,\s*([}\]])/g, '$1');
    try {
      return JSON.parse(repaired);
    } catch {
      throw new Error(`The JSON could not be parsed: ${err.message}`);
    }
  }
}
