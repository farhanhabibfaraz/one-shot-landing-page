# Deploying your page (free)

Your page is plain static files: `index.html` plus any local images. It runs on **any** web host, no server or database needed.

- From the **web builder**: you have a single `index.html`.
- From the **CLI**: `npx oneshot build product.json -o public` gives you a `public/` folder (with `robots.txt` and `sitemap.xml` when `seo.url` is set).

---

## Netlify Drop: 30 seconds, no account needed

1. Go to **https://app.netlify.com/drop**
2. Drag your `index.html` (or the whole `public/` folder) onto the page.
3. You get a live link immediately. Create a free account to keep it and rename it (`Site settings → Change site name`).

**Update later:** open your site in Netlify → **Deploys** → drag the new file/folder onto the drop area.

## GitHub Pages: free, version-controlled

### Option A: your own page repo (recommended for owners with a GitHub account)

1. Create a new repository, e.g. `honey-page`.
2. Upload `index.html` (rename it exactly `index.html`) and any `assets/` folder.
3. **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `(root)` → Save.**
4. After a minute your page is at `https://<username>.github.io/honey-page/`.

### Option B: automatic builds from `product.json`

Use this repository as a template (or fork it), put your `product.json` and `assets/` in a folder (e.g. `my-page/`), and add this workflow as `.github/workflows/my-page.yml`:

```yaml
name: Deploy my landing page
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency: { group: pages, cancel-in-progress: true }
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: { name: github-pages, url: '${{ steps.deployment.outputs.page_url }}' }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: node bin/oneshot.js build my-page/product.json -o public
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with: { path: public }
      - id: deployment
        uses: actions/deploy-pages@v4
```

Then **Settings → Pages → Source: GitHub Actions**. Every edit to `product.json` redeploys your page automatically.

> This repo's own `.github/workflows/pages.yml` deploys the project homepage, builder and demos. Replace it with the workflow above if you only want your product page.

## Cloudflare Pages

1. https://dash.cloudflare.com → **Workers & Pages → Create → Pages → Upload assets**.
2. Name the project, upload the folder, deploy. You get `https://<name>.pages.dev`.

Or connect a Git repo with build command `node bin/oneshot.js build my-page/product.json -o public` and output directory `public`.

## Vercel

```bash
npx vercel deploy public --prod
```

## Traditional hosting / cPanel / FTP

Upload `index.html` and `assets/` into `public_html/` (or a sub-folder like `public_html/honey/`) with the File Manager or any FTP client.

---

## Custom domain

1. Buy a domain (Namecheap, Cloudflare Registrar, Porkbun, or a local registrar).
2. In your host, add the domain:
   - **Netlify:** *Domain management → Add a domain*
   - **GitHub Pages:** *Settings → Pages → Custom domain*
   - **Cloudflare Pages:** *Custom domains → Set up a domain*
3. At your registrar, create the DNS record your host shows you (usually a `CNAME` for `www` and `A`/`ALIAS` records for the root domain).
4. Wait for HTTPS to be issued (minutes to a few hours).
5. Set `"seo": { "url": "https://yourdomain.com/" }` and rebuild, so social previews and the sitemap use the right address.

## After publishing: checklist

- [ ] Open the page **on your phone** and place a test order with every button.
- [ ] Paste the URL into the [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) and [opengraph.xyz](https://www.opengraph.xyz/) to check the preview image.
- [ ] Test speed with [PageSpeed Insights](https://pagespeed.web.dev/).
- [ ] Add the site to [Google Search Console](https://search.google.com/search-console) and submit `sitemap.xml`.
- [ ] Validate structured data with Google's [Rich Results Test](https://search.google.com/test/rich-results).
