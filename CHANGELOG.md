# Changelog

## 1.0.0 — 2026-11-29

### Phase 2 (production)

- Astro SSR with SQLite, admin CMS, RO/RU/EN public site
- Word (.docx) import, multilingual articles, contact messages
- Docker + Caddy deployment path, Playwright e2e in CI

### Back office redesign

- Dedicated `admin.css`, design tokens, mobile drawer and editor save bar
- Auto-filters on articles, instant user role/active saves, text-only top navigation

### Cleanup (chore/cleanup)

- Removed GitHub Pages deploy, legacy deps (`gray-matter`), unused data modules
- ESLint + Prettier + Knip, split CI jobs, Dependabot
- Contact notifications via SMTP (`src/lib/mail.ts`) when configured
- Design references under `docs/design/`, `CONTRIBUTING.md`, updated docs
