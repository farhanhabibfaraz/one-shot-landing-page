# Security Policy

## Supported versions

The latest release on the `main` branch receives security fixes.

## Reporting a vulnerability

**Please do not open a public issue for security problems.**

Use GitHub's private vulnerability reporting: **Security → Report a vulnerability** on this repository. Include:

- a description of the issue and its impact,
- a minimal `product.json` or steps to reproduce,
- the affected version / commit.

You will get a response within 7 days. Once a fix is released, we are happy to credit you in the changelog.

## Scope and security model

OneShot Landing generates static HTML from a config file. Relevant issues include:

- **HTML/JS injection**: config text or URLs that escape `esc()`, `rich()` or `safeUrl()` and execute script in a generated page or in the builder.
- **Unsafe URLs**: `javascript:` or other dangerous schemes reaching an `href`/`src`.
- **Path traversal** in the CLI (`build` asset copying, `serve`).

By design, `headHtml` and `bodyHtml` insert **raw, trusted** HTML chosen by the page owner. They are not a vulnerability, but they are never executed in the builder preview. Never paste a `product.json` from an untrusted source without checking these two fields.

The generated pages never handle payment card data. Payments happen on your checkout provider's page.
