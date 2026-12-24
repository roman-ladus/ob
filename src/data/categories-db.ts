import type { Locale } from '../i18n/types';

export const CATEGORY_IDS = [
  'civil',
  'familie',
  'munca',
  'afaceri',
  'imobiliare',
  'date-personale',
  'proprietate-intelectuala',
  'contraventional',
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

const LABELS: Record<CategoryId, Record<Locale, string>> = {
  civil: { ro: 'Drept civil', ru: 'Гражданское право', en: 'Civil law' },
  familie: { ro: 'Dreptul familiei', ru: 'Семейное право', en: 'Family law' },
  munca: { ro: 'Dreptul muncii', ru: 'Трудовое право', en: 'Employment law' },
  afaceri: {
    ro: 'Consultanță pentru afaceri',
    ru: 'Консультации для бизнеса',
    en: 'Business advisory',
  },
  imobiliare: { ro: 'Imobiliare', ru: 'Недвижимость', en: 'Real estate' },
  'date-personale': {
    ro: 'Protecția datelor cu caracter personal',
    ru: 'Защита персональных данных',
    en: 'Personal data protection',
  },
  'proprietate-intelectuala': {
    ro: 'Proprietate intelectuală',
    ru: 'Интеллектуальная собственность',
    en: 'Intellectual property',
  },
  contraventional: {
    ro: 'Drept contravențional',
    ru: 'Административное право',
    en: 'Contravention law',
  },
};

const LEGACY: Record<string, CategoryId> = {
  Familie: 'familie',
  'Dreptul familiei': 'familie',
  Succesiuni: 'civil',
  'Drept civil': 'civil',
  'Drept civil și contracte': 'civil',
  Imobiliare: 'imobiliare',
  Muncă: 'munca',
  'Dreptul muncii': 'munca',
  Afaceri: 'afaceri',
  'Consultanță pentru afaceri': 'afaceri',
};

export function categoryIdFromLegacy(label: string): CategoryId {
  return LEGACY[label] ?? 'civil';
}

const warnedUnknown = new Set<string>();

export function isCategoryId(id: string): id is CategoryId {
  return (CATEGORY_IDS as readonly string[]).includes(id);
}

/** Safe label for display; unknown ids log once and use civil. */
export function categoryLabel(id: string, locale: Locale): string {
  if (isCategoryId(id)) return LABELS[id][locale];
  if (!warnedUnknown.has(id)) {
    warnedUnknown.add(id);
    console.warn(`[categories] Unknown category "${id}"; using "civil" label.`);
  }
  return LABELS.civil[locale];
}

export function allCategories(locale: Locale) {
  return CATEGORY_IDS.map((id) => ({ id, label: LABELS[id][locale] }));
}