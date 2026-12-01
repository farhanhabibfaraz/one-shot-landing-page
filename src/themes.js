import { isHexColor, mixColors, readableOn, rgba, luminance } from './utils.js';

/**
 * Theme presets. Every preset is a complete palette; owners can override
 * `primary`, `accent`, `background` and `text` from product.json.
 */
export const THEMES = {
  fresh: {
    label: 'Fresh (green, natural, food & wellness)',
    primary: '#15803d', accent: '#f59e0b', bg: '#f6faf4', surface: '#ffffff',
    text: '#0f1f17', muted: '#4a5d51', border: '#dfe9dd', font: 'jakarta', dark: false,
  },
  sunset: {
    label: 'Sunset (warm orange, food, coffee, lifestyle)',
    primary: '#e2561b', accent: '#be123c', bg: '#fff8f2', surface: '#ffffff',
    text: '#2a160b', muted: '#6b5446', border: '#f1e1d4', font: 'fraunces', dark: false,
  },
  ocean: {
    label: 'Ocean (trustworthy blue, gadgets, services)',
    primary: '#2563eb', accent: '#0891b2', bg: '#f5f8ff', surface: '#ffffff',
    text: '#0b1630', muted: '#4b587a', border: '#dfe6f5', font: 'inter', dark: false,
  },
  blush: {
    label: 'Blush (pink, beauty, skincare, fashion)',
    primary: '#c0266d', accent: '#7c3aed', bg: '#fff6f9', surface: '#ffffff',
    text: '#2b0f1d', muted: '#6d4a5b', border: '#f5dde7', font: 'playfair', dark: false,
  },
  earth: {
    label: 'Earth (terracotta, handmade, home, organic)',
    primary: '#9a3a12', accent: '#4d7c0f', bg: '#faf5ee', surface: '#fffdf9',
    text: '#2b2118', muted: '#6b5a4a', border: '#ebdfcf', font: 'dmserif', dark: false,
  },
  mono: {
    label: 'Mono (minimal black & white, design, tech)',
    primary: '#111111', accent: '#e11d48', bg: '#ffffff', surface: '#f6f6f6',
    text: '#111111', muted: '#555555', border: '#e6e6e6', font: 'grotesk', dark: false,
  },
  midnight: {
    label: 'Midnight (dark violet, digital products, fitness, gaming)',
    primary: '#8b5cf6', accent: '#22d3ee', bg: '#0b0b14', surface: '#151522',
    text: '#ececf5', muted: '#a3a3ba', border: '#26263a', font: 'grotesk', dark: true,
  },
  gold: {
    label: 'Gold (dark luxury, jewelry, perfume, premium)',
    primary: '#d4a24c', accent: '#f0dcb4', bg: '#0f0d0a', surface: '#1a1712',
    text: '#f3ece0', muted: '#b5a993', border: '#2e2920', font: 'playfair', dark: true,
  },
};

/** Google Font pairs. `system` uses no web font at all (fastest). */
export const FONT_PAIRS = {
  inter: { label: 'Inter (clean, modern)', heading: 'Inter', body: 'Inter', headingWeight: 800, families: ['Inter:wght@400;500;600;700;800'] },
  jakarta: { label: 'Plus Jakarta Sans (friendly)', heading: 'Plus Jakarta Sans', body: 'Plus Jakarta Sans', headingWeight: 800, families: ['Plus+Jakarta+Sans:wght@400;500;600;700;800'] },
  fraunces: { label: 'Fraunces + Inter (warm, editorial)', heading: 'Fraunces', body: 'Inter', headingWeight: 700, families: ['Fraunces:opsz,wght@9..144,600;9..144,700', 'Inter:wght@400;500;600;700'] },
  playfair: { label: 'Playfair Display + Lato (elegant)', heading: 'Playfair Display', body: 'Lato', headingWeight: 700, families: ['Playfair+Display:wght@600;700', 'Lato:wght@400;700'] },
  dmserif: { label: 'DM Serif Display + DM Sans (crafted)', heading: 'DM Serif Display', body: 'DM Sans', headingWeight: 400, families: ['DM+Serif+Display', 'DM+Sans:wght@400;500;700'] },
  grotesk: { label: 'Space Grotesk + Inter (bold, techy)', heading: 'Space Grotesk', body: 'Inter', headingWeight: 700, families: ['Space+Grotesk:wght@500;700', 'Inter:wght@400;500;600;700'] },
  outfit: { label: 'Outfit (geometric, playful)', heading: 'Outfit', body: 'Outfit', headingWeight: 800, families: ['Outfit:wght@400;500;600;700;800'] },
  system: { label: 'System fonts (fastest, no download)', heading: '', body: '', headingWeight: 800, families: [] },
};

export const RADII = {
  sharp: { card: '4px', button: '4px', image: '4px' },
  soft: { card: '14px', button: '10px', image: '16px' },
  round: { card: '24px', button: '999px', image: '28px' },
};

const SYSTEM_STACK = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif';

function fontStack(name) {
  if (!name) return SYSTEM_STACK;
  const serif = /serif|playfair|fraunces/i.test(name) && !/sans/i.test(name);
  return `"${name}", ${serif ? 'Georgia, "Times New Roman", serif' : SYSTEM_STACK}`;
}

/** Resolve the `theme` block of a config into concrete CSS design tokens. */
export function resolveTheme(themeConfig = {}) {
  const cfg = themeConfig || {};
  const preset = THEMES[cfg.preset] || THEMES.fresh;
  const pick = (key, fallback) => (isHexColor(cfg[key]) ? cfg[key].trim() : fallback);

  const primary = pick('primary', preset.primary);
  const accent = pick('accent', preset.accent);
  const bg = pick('background', preset.bg);
  const text = pick('text', preset.text);
  const dark = cfg.background ? luminance(bg) < 0.2 : preset.dark;
  const surface = cfg.background ? (dark ? mixColors(bg, '#ffffff', 0.92) : '#ffffff') : preset.surface;
  const border = cfg.background ? mixColors(bg, text, 0.88) : preset.border;
  const muted = cfg.text ? mixColors(text, bg, 0.68) : preset.muted;

  const fontKey = FONT_PAIRS[cfg.font] ? cfg.font : preset.font;
  const fonts = FONT_PAIRS[fontKey];
  const radius = RADII[cfg.radius] || RADII.soft;

  return {
    preset: THEMES[cfg.preset] ? cfg.preset : 'fresh',
    dark,
    primary,
    onPrimary: readableOn(primary),
    primarySoft: dark ? rgba(primary, 0.16) : mixColors(primary, '#ffffff', 0.1),
    primaryShadow: rgba(primary, dark ? 0.45 : 0.35),
    accent,
    onAccent: readableOn(accent),
    bg,
    surface,
    alt: dark ? mixColors(bg, '#ffffff', 0.96) : mixColors(bg, primary, 0.965),
    text,
    muted,
    border,
    star: '#f5b301',
    headingFont: fontStack(fonts.heading),
    bodyFont: fontStack(fonts.body),
    headingWeight: fonts.headingWeight,
    fontFamilies: fonts.families,
    radius,
  };
}

export function googleFontsHref(theme) {
  if (!theme.fontFamilies || theme.fontFamilies.length === 0) return '';
  return `https://fonts.googleapis.com/css2?${theme.fontFamilies.map((f) => `family=${f}`).join('&')}&display=swap`;
}
