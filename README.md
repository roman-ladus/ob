# Otilia Botnaru — law office website

Static [Astro](https://astro.build) site for **Otilia Botnaru**, lawyer in Chișinău, Moldova. Designed for deployment on **GitHub Pages**.

## Requirements

- Node.js 20 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:4321`).

### Test GitHub Pages base path

```bash
# PowerShell
$env:BASE_PATH="/otilia-botnaru/"; $env:SITE_URL="https://example.github.io"; npm run build
npm run preview
```

```bash
# bash
BASE_PATH=/otilia-botnaru/ SITE_URL=https://example.github.io npm run build
npx astro preview
```

## Add a blog post

1. Create a new `.md` file in `src/content/blog/`, for example `my-article.md`.
2. Add front matter:

```yaml
---
title: "Article title"
category: Familie  # Familie | Succesiuni | Imobiliare | Muncă | Afaceri
date: 2026-11-16
excerpt: "Short summary for listings and SEO."
draft: false
---
```

3. Write the body in Markdown (headings, lists, tables, blockquotes supported).

The file name (without `.md`) becomes the URL slug: `/blog/my-article/`.

## Contact details and placeholders

Edit **`src/data/site.ts`** — phone, e-mail, address, hours, and related notes.

Practice areas and blog categories: `src/data/areas.ts` and `src/data/categories.ts`.

## Contact form (production)

By default the form shows a demo success message. To POST submissions to an external endpoint (e.g. [Formspree](https://formspree.io/)):

```bash
PUBLIC_FORM_ENDPOINT=https://formspree.io/f/xxxxxxxx npm run build
```

Or set `PUBLIC_FORM_ENDPOINT` in the GitHub Actions workflow / repository secrets when you wire up CI.

JSON body fields: `name`, `phone`, `email`, `area`, `message`.

## Deploy to GitHub Pages

1. Push this project to GitHub on the `main` branch.
2. In the repository: **Settings → Pages → Build and deployment → Source**: choose **GitHub Actions**.
3. On push to `main`, `.github/workflows/deploy.yml` builds with `BASE_PATH=/<repo-name>/` and deploys.

The client preview URL will be:

`https://<username>.github.io/<repo-name>/`

## Design reference

The approved single-file prototype is in `docs-reference/design-reference.html` (not included in the build).

## Phase 2

See **`TODO.md`** for planned backend, auth, and translations.