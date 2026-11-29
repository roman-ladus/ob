import { enPages } from './en';
import { roPages } from './ro';
import { ruPages } from './ru';
import type { AboutContent, AreasSummaries, HomeStep, Locale, LocalePageContent } from './types';

const PAGES: Record<Locale, LocalePageContent> = {
  ro: roPages,
  ru: ruPages,
  en: enPages,
};

function content(locale: Locale): LocalePageContent {
  return PAGES[locale] ?? PAGES.ro;
}

export function aboutContent(locale: Locale): AboutContent {
  return content(locale).aboutContent;
}

export function contactFaq(locale: Locale): { q: string; a: string }[] {
  return content(locale).contactFaq;
}

export function homeSteps(locale: Locale): HomeStep[] {
  return content(locale).homeSteps;
}

export function areasSummaries(locale: Locale): AreasSummaries {
  return content(locale).areasSummaries;
}