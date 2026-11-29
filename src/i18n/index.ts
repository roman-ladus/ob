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