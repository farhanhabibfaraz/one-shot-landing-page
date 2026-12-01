// Public API of OneShot Landing.
//
//   import { renderPage, validateConfig } from 'one-shot-landing-page';
//   const html = renderPage(JSON.parse(fs.readFileSync('product.json', 'utf8')));

export { renderPage, normalizeConfig, resolveCta, buildCss, DEFAULT_LABELS, DEFAULT_SECTION_ORDER, SECTION_NAMES, VERSION } from './render.js';
export { validateConfig } from './validate.js';
export { createStarterConfig } from './starter.js';
export { buildPrompt, buildRepairPrompt, SYSTEM_PROMPT, CONFIG_SHAPE } from './prompt.js';
export { THEMES, FONT_PAIRS, RADII, resolveTheme } from './themes.js';
export { ICONS, ICON_NAMES, icon } from './icons.js';
export { extractJson, formatMoney, safeUrl, esc } from './utils.js';
