import { site } from '../data/site';
import type { Locale } from '../i18n/types';

const GREETING: Record<Locale, string> = {
  ro: 'Bună ziua! Aș dori o consultație juridică.',
  ru: 'Здравствуйте! Я хотел(а) бы получить юридическую консультацию.',
  en: 'Hello! I would like a legal consultation.',
};

export function whatsappUrl(locale: Locale): string {
  return `https://wa.me/${site.whatsappWaMe}?text=${encodeURIComponent(GREETING[locale])}`;
}