# Maintainer guide

How to publish this repository on GitHub and keep it healthy.

## 1. First publish

```bash
# replace the farhanhabibfaraz placeholder everywhere with your GitHub owner/repo
npm run setup:repo -- your-username/oneshot-landing
npm run build:builder
npm test

git init
git add .
git commit -m "Initial release of OneShot Landing v1.0.0"
git branch -M main
git remote add origin https://github.com/your-username/oneshot-landing.git
git push -u origin main
```

## 2. Repository settings

**About** (gear icon on the repo page):

- **Description:** `⚡ Build a beautiful, high-converting landing page for ONE product in one shot. Free & open source for small businesses: WhatsApp & cash-on-delivery orders, any checkout, 8 themes, AI prompt, zero dependencies.`
- **Website:** `https://your-username.github.io/oneshot-landing/`
- **Topics:** `landing-page` `landing-page-generator` `small-business` `static-site-generator` `product-page` `ecommerce` `whatsapp` `cash-on-delivery` `no-code` `ai` `claude` `chatgpt` `html` `javascript` `nodejs` `open-source`

**Settings → General**

- Features: ✅ Issues, ✅ Discussions (great for "Show your page"), ✅ Template repository (lets people click **Use this template**)
- Pull requests: ✅ Allow squash merging, ✅ Automatically delete head branches

**Settings → Pages**

- Build and deployment → **Source: GitHub Actions**. The `Deploy site` workflow publishes the homepage, builder and demos.

**Settings → Branches** (optional): protect `main`, require the `CI` status check.

**Settings → Code security:** enable Dependabot alerts and private vulnerability reporting.

**Social preview** (Settings → General → Social preview): upload `docs/images/banner-1280x640.png` (1280x640).

## 3. Releasing a version

1. Update `version` in `package.json` and `VERSION` in `src/render.js`.
2. Add an entry to `CHANGELOG.md`.
3. `npm run check`
4. Commit, then tag: `git tag v1.1.0 && git push --tags`
5. The `Release` workflow creates a GitHub Release with `oneshot-builder.html` attached, so owners can download the builder from the Releases page.

Optional npm publish: `npm publish --access public` (the `files` field in package.json keeps the package small).

## 4. Triage

- Label new issues: `bug`, `enhancement`, `theme`, `translation`, `docs`, `good first issue`.
- Translations and themes are perfect `good first issue` material.
- Ask for the `product.json` (with private data removed) when someone reports a rendering bug.
