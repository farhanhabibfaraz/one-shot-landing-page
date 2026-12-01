# Customizing & architecture (for developers)

OneShot Landing is intentionally small: plain ES modules, no framework, no build step, zero runtime dependencies (the Anthropic SDK is only loaded by the optional `ai` command).

## Project layout

```
oneshot-landing/
├── bin/oneshot.js            CLI: new · ai · prompt · build · dev · validate · serve · themes
├── src/
│   ├── index.js              Public library API
│   ├── render.js             Config → complete HTML document (sections, CSS, client JS, SEO)
│   ├── themes.js             Theme presets, font pairs, radius scales → design tokens
│   ├── icons.js              Inline SVG icon set
│   ├── validate.js           Friendly errors & conversion tips
│   ├── starter.js            Answers → full config without AI (wizard + builder)
│   ├── prompt.js             The one-shot AI prompt
│   └── utils.js              Escaping, URL safety, money, colors, JSON extraction
├── builder/builder.html      Web builder UI (template)
├── dist/oneshot-builder.html Built single-file offline builder (committed, CI checks it's fresh)
├── schema/                   JSON Schema (generated)
├── prompts/                  Copy-paste prompts (one-shot prompt is generated)
├── examples/                 Demo configs + assets
├── site/oneshot.json         The project homepage, rendered by OneShot itself
├── integrations/             Google Sheets order receiver
├── scripts/                  bundle (builder), build-site (GitHub Pages), generate, set-repo
└── tests/                    node:test suites
```

## How rendering works

```
product.json ──normalizeConfig──▶ config with defaults
             ──resolveTheme─────▶ design tokens (colors, contrast, fonts, radii)
             ──resolveCta───────▶ where every "buy" button goes
             ──section renderers▶ HTML strings, in `sections` order, empty sections skipped
             ──buildCss(tokens)─▶ one inline <style>
             ──CLIENT_JS────────▶ ~4 KB vanilla JS (reveal, countdown, sticky bar, form, lightbox, video)
             ═▶ one self-contained index.html
```

Everything is a pure function of the config. Same input, same output. That makes it trivial to test and safe to run in the browser.

**Security model.** All config text is HTML-escaped (`esc`/`rich`), every URL passes `safeUrl` (blocks `javascript:` and non-image `data:` URLs), JSON in `<script>` tags is escaped against `</script>` breakouts. The only raw HTML is `headHtml`/`bodyHtml`, which is documented as trusted owner code and disabled in the builder preview.

## Adding a theme

Add an entry to `THEMES` in [`src/themes.js`](../src/themes.js):

```js
forest: {
  label: 'Forest (deep green, outdoor, eco)',
  primary: '#166534', accent: '#ca8a04', bg: '#f4f7f2', surface: '#ffffff',
  text: '#0f1d14', muted: '#4b5e51', border: '#dde7dc', font: 'outfit', dark: false,
},
```

Then run `npm run generate` (schema + prompt pick it up), `npm run build:builder`, and `npm test`. Please check the contrast of `muted` on `bg` (aim for WCAG AA, 4.5:1).

## Adding a section

1. Write `renderMySection(c)` in `src/render.js`. Return `''` when there's no content.
2. Register it in `SECTION_RENDERERS` and add the name to `DEFAULT_SECTION_ORDER`.
3. Add styles to `buildCss` (use the CSS variables: `--primary`, `--surface`, `--r-card`…).
4. Add a default title to `DEFAULT_LABELS`, validation rules to `validate.js`, schema to `scripts/generate.js`, and docs to `docs/CONFIG.md`.
5. Add a test in `tests/render.test.js`, and use it in at least one example.

## Adding an icon

Add 24×24 stroke paths to `ICONS` in [`src/icons.js`](../src/icons.js) (`stroke="currentColor"`, round caps). [Lucide](https://lucide.dev) (ISC license) is a great reference style.

## Translating the UI

All visible strings live in `DEFAULT_LABELS` (`src/render.js`). Pages override them with `labels`. To contribute a language, add `docs/translations/<lang>.json` (see the existing ones).

## Using the library

```js
import { renderPage, validateConfig, createStarterConfig, buildPrompt, THEMES } from 'one-shot-landing-page';

// Generate pages for 100 products from a CSV, a CMS or a database:
for (const row of products) {
  const cfg = createStarterConfig({ businessName: 'Acme', productName: row.name, price: row.price, benefits: row.benefits, checkoutUrl: row.url, orderMethod: 'link' });
  fs.writeFileSync(`out/${row.slug}/index.html`, renderPage(cfg));
}
```

`renderPage(config, { preview: true })` skips analytics and custom HTML (used by the builder).

## The web builder

`builder/builder.html` is a template with a `/*__ONESHOT_BUNDLE__*/` marker. `scripts/bundle.js` concatenates the `src/` modules (stripping `import`/`export`, so module-level names must be unique across files), adds the examples (with images inlined as data URLs) and writes `dist/oneshot-builder.html`. One file, opens from disk, works offline.

```bash
npm run builder      # bundle + serve at http://localhost:3000/oneshot-builder.html
```

CI fails if `dist/oneshot-builder.html` is out of date, so run `npm run build:builder` before committing changes to `src/` or `builder/`.

## The GitHub Pages site

`npm run build:site` creates `_site/` with the homepage (`site/oneshot.json`), the builder and all examples. `.github/workflows/pages.yml` deploys it on every push to `main`.

## Useful commands

```bash
npm test                     # all tests
npm run check                # rebuild builder + tests (run before a PR)
npm run generate             # regenerate schema + prompt docs
npx oneshot dev examples/honey.json   # live-reload any config
npm run preview:site         # build and serve the whole website
```
