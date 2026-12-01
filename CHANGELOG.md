# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-01

### Added

- Renderer: config → single self-contained, mobile-first HTML page (~50 KB)
- 15 sections: hero, trust, problem, features, highlights, video, gallery, steps, comparison, testimonials, pricing, guarantee, order form, FAQ, final CTA
- 8 theme presets, 8 font pairs, 3 corner styles, automatic contrast for custom colors
- Order flows: checkout links, WhatsApp, cash-on-delivery form (WhatsApp, email, Formspree, Google Sheets)
- Live order totals, package and variant selection, delivery fee, honeypot spam protection
- Announcement bar with real-deadline countdown, sticky mobile buy bar, floating WhatsApp button
- SEO: meta, Open Graph, canonical, Product + FAQ structured data, sitemap.xml, robots.txt
- Analytics: GA4, Meta Pixel, TikTok Pixel, Plausible, with conversion events
- Full UI translation via `labels`, RTL support; translations for bn, es, fr, pt, ar, hi
- CLI: `new`, `ai`, `prompt`, `build`, `dev` (live reload), `validate`, `serve`, `themes`
- One-shot AI prompt with honesty rules; `ai` command using the Claude API with automatic self-repair
- Single-file offline web builder with Quick start, AI one-shot, Design and JSON editors
- JSON Schema for editor autocomplete, validator with friendly errors and conversion tips
- Five example pages, project homepage, GitHub Pages deployment, CI, tests
