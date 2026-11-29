import { describe, expect, it } from 'vitest';
import {
  articleLocalePaths,
  localizedPath,
  localeFromPathname,
  stripLocaleFromPath,
  switchLocalePath,
} from './paths';

const BAD = [/\/ru\/ru/, /\/en\/en/, /\/ru\/en/, /\/en\/ru/];

function expectNoDoublePrefix(href: string) {
  for (const re of BAD) expect(href).not.toMatch(re);
}

describe('switchLocalePath', () => {
  it('switches home RO ↔ RU ↔ EN', () => {
    expect(switchLocalePath('ro', 'ru', '/')).toBe('/ru/');
    expect(switchLocalePath('ro', 'en', '/')).toBe('/en/');
    expect(switchLocalePath('ru', 'ro', '/ru/')).toBe('/');
    expect(switchLocalePath('en', 'ro', '/en/')).toBe('/');
    expect(switchLocalePath('en', 'ru', '/en/')).toBe('/ru/');
    expect(switchLocalePath('ru', 'en', '/ru/')).toBe('/en/');
  });

  it('switches /despre/ across locales', () => {
    expect(switchLocalePath('ro', 'ru', '/despre/')).toBe('/ru/despre/');
    expect(switchLocalePath('ru', 'ro', '/ru/despre/')).toBe('/despre/');
    expect(switchLocalePath('en', 'ru', '/en/despre/')).toBe('/ru/despre/');
  });

  it('switches blog article paths', () => {
    expect(switchLocalePath('ru', 'en', '/ru/blog/my-slug/')).toBe('/en/blog/my-slug/');
    expect(switchLocalePath('ro', 'ru', '/blog/my-slug/')).toBe('/ru/blog/my-slug/');
  });

  it('never double-prefixes locales', () => {
    const paths = ['/', '/despre/', '/ru/', '/ru/despre/', '/en/blog/x/', '/blog/y/'];
    const locales = ['ro', 'ru', 'en'] as const;
    for (const from of locales) {
      for (const to of locales) {
        for (const p of paths) {
          const out = switchLocalePath(from, to, p);
          expectNoDoublePrefix(out);
        }
      }
    }
  });
});

describe('stripLocaleFromPath with BASE_URL', () => {
  it('strips base before locale prefix', () => {
    expect(stripLocaleFromPath('/ob/ru/despre/', '/ob/')).toBe('/despre/');
    expect(stripLocaleFromPath('/ob/en/', '/ob/')).toBe('/');
    expect(localizedPath('ru', stripLocaleFromPath('/ob/ru/despre/', '/ob/'))).toBe('/ru/despre/');
  });
});

describe('localeFromPathname', () => {
  it('detects locale from pathname', () => {
    expect(localeFromPathname('/despre/')).toBe('ro');
    expect(localeFromPathname('/ru/does-not-exist/')).toBe('ru');
    expect(localeFromPathname('/en/blog/x/')).toBe('en');
    expect(localeFromPathname('/ob/ru/foo/', '/ob/')).toBe('ru');
  });
});

describe('articleLocalePaths', () => {
  it('uses slug per language or blog index', () => {
    const hrefs = articleLocalePaths([
      { lang: 'ro', slug: 'a-ro' },
      { lang: 'ru', slug: 'a-ru' },
    ]);
    expect(hrefs.ro).toBe('/blog/a-ro/');
    expect(hrefs.ru).toBe('/ru/blog/a-ru/');
    expect(hrefs.en).toBe('/en/blog/');
  });
});
