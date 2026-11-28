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
$env:BASE_PATH="/ob/"; $env:SITE_URL="https://roman-ladus.github.io"; npm run build
npm run preview
```

```bash
# bash
BASE_PATH=/ob/ SITE_URL=https://roman-ladus.github.io npm run build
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

This repository is **[roman-ladus/ob](https://github.com/roman-ladus/ob)** on GitHub. The live site:

**https://roman-ladus.github.io/ob/**

### One-time setup

1. In the repository: **Settings → Pages → Build and deployment → Source** → **GitHub Actions** (not “Deploy from a branch”).  
   If the source stays on a branch, GitHub runs the built-in `pages-build-deployment` Jekyll workflow on raw source and the Astro site will not deploy correctly.
2. The `github-pages` environment is created automatically on the first successful deploy workflow run.

### Routine deploys

1. Push to **`main`** (or run **Actions → Deploy to GitHub Pages → Run workflow**).
2. Workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) sets `BASE_PATH=/ob/` and `SITE_URL=https://roman-ladus.github.io`, builds with [`withastro/action`](https://github.com/withastro/action), and deploys via `actions/deploy-pages`.

Do **not** add a second `upload-pages-artifact` step after `withastro/action@v4` — the action already uploads the Pages artifact.

## Design reference

The approved single-file prototype is in `docs-reference/design-reference.html` (not included in the build).

## Phase 2

See **`TODO.md`** for planned backend, auth, and translations.