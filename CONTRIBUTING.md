# Contributing

## Branches and commits

- Branch from `main` with a short prefix: `feat/`, `fix/`, `chore/`, `docs/`, `refactor/`, `ci/`, `style/`.
- One concern per commit; [Conventional Commits](https://www.conventionalcommits.org/) subjects (`chore:`, `docs:`, etc.).
- Open a PR to `main`; wait for green CI before merging.

## Before you push

```bash
npm run check
```

This runs lint, format check, typecheck, unit tests, build, custom guards, knip, and e2e (same as CI).

## Code organisation

- `src/components/` — Astro UI (PascalCase filenames).
- `src/lib/server/` — server-only modules (db, auth, mail, docx); do not import from client scripts.
- `src/lib/shared/` — isomorphic helpers safe on client and server.
- `src/scripts/` — client-side TypeScript loaded by admin pages.
- `src/pages/api/` — HTTP API routes (auth → origin guard → Zod → handler).
- `src/styles/global.css` — public site; `admin.css` — back office only.
- Constants (limits, cookie names, routes) live in `src/config/app.ts`.

## Design changes

Approved layout references live in `docs/design/`. Update the HTML prototype first, then mirror changes in Astro/CSS. The app does not serve those files.

## Tests

- Unit: `npm test` (Vitest).
- E2e: `npm run test:e2e` (starts production server on port 4333 by default).
- Visual baselines: `e2e/visual-parity.spec.ts` (run when changing layout/CSS).
