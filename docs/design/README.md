# Design references

Static HTML prototypes approved for visual layout. They are **not** served by the app and are excluded from production builds.

| File               | Purpose                                                        |
| ------------------ | -------------------------------------------------------------- |
| `public-site.html` | Public marketing site (phase 1 reference)                      |
| `back-office.html` | Admin back office (articles, editor, messages, users, account) |

Open locally in a browser and use the view switcher in `back-office.html` to compare sections. Playwright captures `app-*` vs `reference-*` screenshots under `e2e/artifacts/admin-reference/` during `npm run test:e2e`.

Design changes should start here, then be implemented in `src/` styles and components.
