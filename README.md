# Otilia Botnaru — law office website (phase 2)

Full-stack **Astro 5** application (`output: 'server'`, `@astrojs/node` standalone) for **Otilia Botnaru**, lawyer in Chișinău. Public site in **RO / RU / EN**, SQLite blog, Word (.docx) back office, contact messages.

A static **demo** of the public site can be published on [GitHub Pages](https://roman-ladus.github.io/ob/). The real site, with the back office, needs the server deployment below.

## Requirements

- **Node.js 20+** (Docker image uses **22 LTS**)
- **npm**

## Local development

```bash
cp .env.example .env
# Edit .env: SESSION_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD, SITE_URL

npm install --legacy-peer-deps
npm run template:docx   # optional: public/model-articol.docx
npm run dev
```

Open `http://localhost:4321`.

On first start, migrations run automatically. If no users exist, the app creates **ADMIN_USERNAME** / **ADMIN_PASSWORD** from `.env` with **must change password** on first login.

Five legacy Romanian articles are imported once from `scripts/seed-data/blog/*.md` (categories mapped to the current eight practice areas).

### Reset local database

If categories or schema drift after switching branches (e.g. old `succesiuni` posts vs new eight categories), reset the local DB:

1. Stop the dev server.
2. Run `npm run db:reset` and type `YES` to confirm. The command keeps a backup copy in `data/backups/`.
3. Run `npm run dev` again — migrations run, and the admin account is recreated from `ADMIN_USERNAME` / `ADMIN_PASSWORD` in `.env`.

Resetting recreates the admin from `.env`. It does not change an existing user's password on a normal start: bootstrap creates the admin only when the users table is empty.

Production data: use `npm run backup` before destructive steps.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm test` | Vitest unit tests |
| `npm run check` | Inline-script guard, API guard, Vitest, production build |
| `npm run test:e2e` | Playwright (run `npm run build` first) |
| `npm run typecheck` | `astro check` |
| `npm run template:docx` | Generate Word article template |
| `npm run backup` | SQLite + uploads backup to `data/backups/` |
| `npm run db:reset` | Confirm, back up, then delete `data/site.db` so the next start recreates the admin from `.env` |
| `npm run reset-password -- <user> <new-pass>` | Emergency password reset (CLI) |
| `npm run export:demo` | Export published posts and cover files into `demo/` |
| `npm run build:demo` | Static demo build into `dist-demo/` for GitHub Pages |
| `npm run test:e2e:demo` | Playwright checks against the built demo under `/ob/` |

## Data directory

All persistent data lives in **`data/`** (gitignored):

- `site.db` — SQLite (users, sessions, posts, translations, messages)
- `uploads/` — images from Word conversion
- `backups/` — rolling backups (14 kept)

**Back up `data/` regularly** (see `npm run backup`).

## Back office

- URL: `/admin/`
- Romanian UI, same design system as the public site
- Upload **.docx** only (max 15 MB); template: `/model-articol.docx`
- Client guide (Romanian): **`GHID-ADMIN.md`**

## Contact form

`POST /api/contact` — stored in DB; optional e-mail if SMTP vars are set in `.env`.

## Deploy — VPS with Docker Compose + Caddy

1. Point DNS **A** record for your domain to the server.
2. Clone the repo on the server.
3. `cp .env.example .env` and set:
   - `DOMAIN=yourdomain.md`
   - `SITE_URL=https://yourdomain.md`
   - `SESSION_SECRET` (long random string)
   - `ADMIN_USERNAME` / `ADMIN_PASSWORD`
   - SMTP / `CONTACT_TO` if you want e-mail
4. `docker compose up -d --build`
5. Caddy obtains HTTPS automatically (ports 80/443 open).
6. Schedule daily backup, e.g. cron: `0 3 * * * cd /path/to/app && npm run backup`

## Deploy — Railway or Render

1. Connect the GitHub repo; **build command:** `npm ci --legacy-peer-deps && npm run build`
2. **Start command:** `node ./dist/server/entry.mjs`
3. Set the same env vars as `.env.example`.
4. Attach a **persistent volume** mounted at **`/app/data`** (working directory `/app` in the Dockerfile).
5. Set `PORT` from the platform if required (Node adapter reads `PORT`).

## Demo on GitHub Pages

The GitHub Pages build is a **static demo** of the public site for showing the client. It has every public page in RO/RU/EN, the 404 page, the sitemap, and robots.txt. It has no `/admin/` routes and no `/api/` routes. The contact form is visible, but sending is disabled; the phone and WhatsApp buttons still work.

The real site with the back office **needs the server deployment**. GitHub Pages cannot run SQLite, sessions, or the admin.

Refresh the demo after publishing new articles:

1. `npm run export:demo` — writes `demo/content.json` and `demo/uploads/` from the local database.
2. Commit those files.
3. Push to `main` (or run the **Demo on GitHub Pages** workflow). The workflow builds with `BASE_PATH=/<repo-name>/` and deploys `dist-demo/`.

Local preview: `npm run build:demo`, then `node scripts/serve-demo.mjs`, and open `http://127.0.0.1:4173/ob/`.

## CI

`.github/workflows/ci.yml` runs on push/PR to `main`: install, test, build.

`.github/workflows/pages-demo.yml` builds the static demo, runs the demo Playwright checks, and deploys to GitHub Pages on push to `main` or `workflow_dispatch`.

## Lost admin password

On the server (with access to `data/site.db`):

```bash
npm run reset-password -- admin 'NewSecurePass123'
```

The user must change the password at next login; all sessions are revoked.

## Dependencies

**sharp is pinned to 0.34.5** for both the app and Astro (`package.json` dependency plus npm `overrides`). Astro 5.18 ships Sharp 0.34.x / libvips 8.17. Loading a newer Sharp (for example 0.35.x / libvips 8.18) in the same Node process made `/_image` fail with `colourspace: parameter space not set`. Upgrade Sharp only together with the version Astro supports.

## Architecture notes

- SQLite + Drizzle ORM; mammoth + sanitize-html + sharp for Word conversion
- Sessions: HttpOnly cookie, argon2id passwords
- i18n: `/` = RO, `/ru/`, `/en/`

See **`TODO.md`** for possible future enhancements.

## Phase 1 reference

Design prototype: `docs-reference/design-reference.html`