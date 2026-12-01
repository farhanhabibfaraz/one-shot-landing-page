# Contributing to OneShot Landing

Thank you for helping small businesses sell online! 🎉 Every contribution counts: a typo fix, a translation, a theme, a bug report, or a new section.

## Ways to help (no code needed)

- **Translate** the UI labels into your language → `docs/translations/<lang>.json`
- **Improve the docs**, especially for non-technical owners
- **Report bugs** with the `product.json` that causes them (remove private data)
- **Share your page** in Discussions → "Show and tell"
- **Improve the AI prompt** (`src/prompt.js`) with evidence: before/after outputs

## Development setup

Requirements: **Node.js 20+**. That's it: no runtime dependencies, no bundler.

```bash
git clone https://github.com/farhanhabibfaraz/one-shot-landing-page.git
cd one-shot-landing-page
npm install
npm test
```

Useful commands:

| Command | What it does |
|---|---|
| `npx oneshot dev examples/honey.json` | Live-reload preview of a config |
| `npm run builder` | Build and serve the web builder |
| `npm run preview:site` | Build and serve the GitHub Pages site |
| `npm run generate` | Regenerate `schema/` and `prompts/one-shot-prompt.md` |
| `npm run check` | Rebuild the builder + run all tests (run before every PR) |

Architecture overview: [docs/CUSTOMIZING.md](docs/CUSTOMIZING.md).

## Pull request checklist

- [ ] `npm run check` passes
- [ ] If you changed `src/` or `builder/`: you committed the rebuilt `dist/oneshot-builder.html`
- [ ] If you changed themes, icons, labels or the prompt: you ran `npm run generate`
- [ ] New options are documented in `docs/CONFIG.md` and validated in `src/validate.js`
- [ ] New behaviour has a test in `tests/`
- [ ] Generated pages still work on a 390 px wide phone and with keyboard only

## Code style

- Modern JavaScript (ES2022), ES modules, 2-space indent, single quotes, semicolons
- **No runtime dependencies.** The core must keep working by double-clicking one HTML file.
- Everything user-provided must go through `esc()` / `rich()` / `safeUrl()`.
- Module-level names in `src/` must be unique across files (the builder bundles them into one scope).
- Client-side JS in generated pages stays small, dependency-free and works without it where possible.

## Guiding principles

1. **Owners first.** If a business owner can't understand a feature, it needs better defaults or docs.
2. **Fast on cheap phones.** Every kilobyte matters.
3. **Honest by design.** No features that help fake reviews, fake scarcity or fake discounts.
4. **One page, one product.** Features that dilute focus belong in another project.

## Commit messages

Short, imperative: `Add Turkish translation`, `Fix countdown on Safari`. Reference issues with `Fixes #123`.

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE) and that you follow our [Code of Conduct](CODE_OF_CONDUCT.md).
