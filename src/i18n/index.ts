import type { Locale, LocalePageContent, UiStrings } from './types';
import { enPages, enStrings } from './en';
import { roPages, roStrings } from './ro';
import { ruPages, ruStrings } from './ru';

export type { Locale, UiStrings, LocalePageContent, AboutContent, AreasSummaries, HomeStep, PracticeAreaStrings } from './types';
export { LOCALES } from './types';

const STRINGS: Record<Locale, UiStrings> = {
  ro: roStrings,
  ru: ruStrings,
  en: enStrings,
};

const PAGES: Record<Locale, LocalePageContent> = {
  ro: roPages,
  ru: ruPages,
  en: enPages,
};

const INTL_LOCALE: Record<Locale, string> = {
  ro: 'ro-MD',
  ru: 'ru-RU',
  en: 'en-GB',
};

export function getStrings(locale: Locale): UiStrings {
  return STRINGS[locale] ?? STRINGS.ro;
}

export function getPageContent(locale: Locale): LocalePageContent {
  return PAGES[locale] ?? PAGES.ro;
}

export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

const SHORT_MONTHS: Record<Locale, readonly string[]> = {
  ro: ['ian.', 'feb.', 'mar.', 'apr.', 'mai', 'iun.', 'iul.', 'aug.', 'sept.', 'oct.', 'nov.', 'dec.'],
  ru: ['янв.', 'февр.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'],
};

/** Card meta date, e.g. "8 oct. 2026". */
export function formatDateShort(date: Date, locale: Locale): string {
  const months = SHORT_MONTHS[locale] ?? SHORT_MONTHS.ro;
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}