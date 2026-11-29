# Content placeholders

Replace when the client returns the questionnaire. Canonical values:

| Field                                  | Location                                                               |
| -------------------------------------- | ---------------------------------------------------------------------- |
| Site name, lawyer name, tagline        | `src/data/site.ts`                                                     |
| Phone, e-mail, address, hours          | `src/data/site.ts` + `src/i18n/{ro,ru,en}.ts` (footer, contact, about) |
| Practice areas copy                    | `src/i18n/{ro,ru,en}.ts` → `areas`, `home`                             |
| Biography / about                      | `src/i18n/{ro,ru,en}.ts` → `about`                                     |
| SEO defaults                           | `src/components/PageHead.astro`, per-page titles in i18n               |
| `demoNote` on contact (if still shown) | i18n `contact` — remove or replace when SMTP is live                   |
