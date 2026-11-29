import type { Locale } from '../i18n/types';
import { LOCALES } from '../i18n/types';
import { url } from './url';

export function localePrefix(locale: Locale): string {
  if (locale === 'ro') return '';
  return `/${locale}`;
}

export function localizedPath(locale: Locale, path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  const prefix = localePrefix(locale);
  if (!prefix) return p === '/' ? '/' : p.endsWith('/') ? p : `${p}/`;
  const combined = `${prefix}${p}`;
  return combined.endsWith('/') ? combined : `${combined}/`;
}

/** Remove Astro `BASE_URL` prefix from a pathname (e.g. `/repo/ru/` → `/ru/`). */
export function stripBaseFromPath(pathname: string, baseUrl = '/'): string {
  let p = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (baseUrl === '/' || baseUrl === '') return p;
  const base = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  if (p === base || p === `${base}/`) return '/';
  const prefix = `${base}/`;
  if (p.startsWith(prefix)) {
    p = `/${p.slice(prefix.length)}`;
    if (!p || p === '/') return '/';
  }
  return p;
}

/** Strip /ru or /en URL prefix (after optional base) so locale switching keeps the same page. */
export function stripLocaleFromPath(path: string, baseUrl = '/'): string {
  const p = stripBaseFromPath(path, baseUrl);
  if (p === '/ru' || p === '/ru/') return '/';
  if (p === '/en' || p === '/en/') return '/';
  if (p.startsWith('/ru/')) return p.slice(3) || '/';
  if (p.startsWith('/en/')) return p.slice(3) || '/';
  return p;
}

export function localeFromPathname(pathname: string, baseUrl = '/'): Locale {
  const p = stripBaseFromPath(pathname, baseUrl);
  if (p === '/ru' || p.startsWith('/ru/')) return 'ru';
  if (p === '/en' || p.startsWith('/en/')) return 'en';
  return 'ro';
}

export function switchLocalePath(_currentLocale: Locale, target: Locale, path: string): string {
  return localizedPath(target, stripLocaleFromPath(path));
}

export function localeUrl(locale: Locale, path: string): string {
  return url(localizedPath(locale, path));
}

/** Language switcher hrefs on blog articles: real slug per language or that locale's blog index. */
export function articleLocalePaths(
  alternates: { lang: string; slug: string }[],
): Record<Locale, string> {
  const slugByLang = new Map(alternates.map((t) => [t.lang as Locale, t.slug]));
  const result = {} as Record<Locale, string>;
  for (const loc of LOCALES) {
    const slug = slugByLang.get(loc);
    result[loc] = slug ? localizedPath(loc, `/blog/${slug}/`) : localizedPath(loc, '/blog/');
  }
  return result;
}