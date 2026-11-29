# Otilia Botnaru

Multilingual law-office website (Romanian, Russian, English) with a Word-based CMS. **Astro 5** SSR, **SQLite**, admin back office, contact form, Docker deployment.

## Tech stack

- Astro 5 + `@astrojs/node` (standalone)
- SQLite + Drizzle ORM, Argon2 sessions
- Mammoth (docx → HTML), Sharp (images)
- Vitest, Playwright, ESLint, Prettier, Knip

## Project structure

```
src/
  components/     # Astro UI (public + admin/)
  config/         # App-wide constants
  data/           # Site metadata, category DB ids
  db/             # Schema, migrations, seed
  i18n/           # ro / ru / en strings
  layouts/        # BaseLayout, AdminLayout
  lib/            # Server helpers (auth, posts, mail, docx, …)
  pages/          # Routes + api/
  scripts/        # Client admin editor
  styles/         # global.css (public), admin.css (back office)
docs/design/      # Approved HTML prototypes (not served)
scripts/          # CLI: backup, fixtures, template docx, guards
e2e/              # Playwright tests
```

## Local development

```bash
cp .env.example .env
npm ci
npm run template:docx   # optional: public/model-articol.docx
npm run dev
```

Open `http://localhost:4321`. On first run, migrations apply and `ADMIN_USERNAME` / `ADMIN_PASSWORD` from `.env` create the initial admin (must change password on first login). Legacy demo articles import once from `scripts/seed-data/blog/*.md` if the DB is empty.

## Environment variables

| Variable                                           | Required   | Description                                                                              |
| -------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------- |
| `SITE_URL`                                         | yes        | Public origin, e.g. `http://localhost:4321`                                              |
| `DOMAIN`                                           | prod       | Hostname for Caddy                                                                       |
| `SESSION_SECRET`                                   | yes        | ≥16 chars; session signing                                                               |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD`                | first boot | Seed admin when DB has no users                                                          |
| `OB_DATA_DIR`                                      | optional   | Default `./data`                                                                         |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | optional   | Outbound mail                                                                            |
| `SMTP_FROM`                                        | optional   | `From` header (e.g. `Otilia Botnaru — site <site@botnaru.md>`); defaults to `CONTACT_TO` |
| `CONTACT_TO`                                       | with SMTP  | Inbox for contact notifications                                                          |

See `.env.example` for placeholders.

## Common tasks

| Task                      | Command                                                 |
| ------------------------- | ------------------------------------------------------- |
| Dev server                | `npm run dev`                                           |
| Create admin (if missing) | Set `ADMIN_*` in `.env`, delete `data/site.db`, restart |
| Reset password            | `npm run reset-password -- <user> <new-password>`       |
| Backup DB + uploads       | `npm run backup`                                        |
| Word article template     | `npm run template:docx` → `public/model-articol.docx`   |

## Testing

```bash
npm run check          # lint, format, typecheck, unit, build, guards, knip
npm run test:e2e       # Playwright (builds prod server on E2E_PORT)
```

## Deployment

**Docker Compose + Caddy** (recommended on a VPS): configure `.env`, then `docker compose up -d --build`. Health: `GET /healthz`.

**Railway / Render**: build `npm ci && npm run build`, start `npm start`, persistent volume on `data/`.

Romanian admin guide: **`GHID-ADMIN.md`**. Contributor workflow: **`CONTRIBUTING.md`**.

## Troubleshooting

| Issue                           | What to try                                                         |
| ------------------------------- | ------------------------------------------------------------------- |
| Admin login loops               | Check `SESSION_SECRET`, clock, cookie over HTTPS in prod            |
| Upload fails                    | File must be `.docx`, under 15 MB; check `data/uploads` permissions |
| Contact “sent” but no email     | Message is always stored; set SMTP + `CONTACT_TO` for notifications |
| `better-sqlite3` install errors | Use Node 22 LTS; on Windows close processes locking `node_modules`  |

Design references: `docs/design/README.md`. Content placeholders: `docs/CONTENT-TODO.md`.
