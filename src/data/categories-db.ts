import type { Locale } from '../i18n/types';

export const CATEGORY_IDS = [
  'familie',
  'succesiuni',
  'imobiliare',
  'munca',
  'afaceri',
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

const LABELS: Record<CategoryId, Record<Locale, string>> = {
  familie: { ro: 'Familie', ru: 'Семейное право', en: 'Family law' },
  succesiuni: { ro: 'Succesiuni', ru: 'Наследство', en: 'Inheritance' },
  imobiliare: { ro: 'Imobiliare', ru: 'Недвижимость', en: 'Real estate' },
  munca: { ro: 'Muncă', ru: 'Трудовое право', en: 'Employment' },
  afaceri: { ro: 'Afaceri', ru: 'Бизнес', en: 'Business' },
};

const LEGACY: Record<string, CategoryId> = {
  Familie: 'familie',
  Succesiuni: 'succesiuni',
  Imobiliare: 'imobiliare',
  Muncă: 'munca',
  Afaceri: 'afaceri',
};

export function categoryIdFromLegacy(label: string): CategoryId {
  return LEGACY[label] ?? 'familie';
}

export function categoryLabel(id: CategoryId, locale: Locale): string {
  return LABELS[id][locale];
}

export function allCategories(locale: Locale) {
  return CATEGORY_IDS.map((id) => ({ id, label: LABELS[id][locale] }));
}