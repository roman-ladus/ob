import type { Locale } from '../i18n/types';

const RO_HINTS =
  /\b(și|sau|care|pentru|moștenire|instanță|notar|dreptul|avocat|copii|căsătorie)\b|[ăâîșțĂÂÎȘȚ]/i;

export function detectLanguage(text: string): Locale {
  const plain = text.replace(/<[^>]+>/g, ' ');
  const cyrillic = (plain.match(/[\u0400-\u04FF]/g) ?? []).length;
  const latin = (plain.match(/[A-Za-z\u00C0-\u024FăâîșțĂÂÎȘȚ]/g) ?? []).length;
  if (cyrillic > latin * 0.4) return 'ru';
  if (RO_HINTS.test(plain)) return 'ro';
  return 'en';
}
