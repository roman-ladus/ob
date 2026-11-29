import type { Locale } from '../i18n/types';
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

/** Strip /ru or /en URL prefix so locale switching keeps the same page. */
export function stripLocaleFromPath(path: string): string {
  if (path === '/ru' || path === '/ru/') return '/';
  if (path === '/en' || path === '/en/') return '/';
  if (path.startsWith('/ru/')) return path.slice(3) || '/';
  if (path.startsWith('/en/')) return path.slice(3) || '/';
  return path;
}

export function switchLocalePath(_currentLocale: Locale, target: Locale, path: string): string {
  return localizedPath(target, stripLocaleFromPath(path));
}

export function localeUrl(locale: Locale, path: string): string {
  return url(localizedPath(locale, path));
}