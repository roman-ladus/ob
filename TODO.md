# Phase 2 — planned backend and integrations

## Authenticated admin

- Replace the public `/admin/` demo with a login-protected area.
- Server-side session or token auth; remove `noindex` only for the public site, keep admin non-indexable.

## Word → article pipeline

- Upload `.docx` on the server (not in the browser).
- Convert with [mammoth](https://github.com/mwilliamson/mammoth.js) to HTML or Markdown.
- Store articles in a database or commit generated `.md` files via a controlled workflow.

## Contact form

- Send e-mail to the law office inbox (or CRM) instead of demo / third-party-only mode.
- Optional: rate limiting and spam protection.

## Internationalisation (RU / EN)

- The header switcher currently shows a “coming soon” toast for RU and EN.
- Add locale routes or a CMS for translated copy and blog posts.

## Real contact data

- Replace placeholders in `src/data/site.ts` (phone, address).
- Complete the “Parcurs profesional” section on `/despre/`.
- Add phone and street address to home page JSON-LD when confirmed.