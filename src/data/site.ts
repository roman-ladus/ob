import type { Locale } from '../i18n/types';

const MAP_QUERY = 'str. Armenească 25, of. 13, MD-2012, mun. Chișinău';

export const site = {
  name: 'Otilia Botnaru',
  legalName: 'Cabinetul Avocatului Otilia Botnaru',
  defaultTitle: 'Otilia Botnaru',
  city: 'Chișinău',
  country: 'MD',
  postalCode: 'MD-2012',
  streetAddress: 'str. Armenească 25, of. 13',
  phoneTel: '+37360395361',
  whatsappWaMe: '37360395361',
  /** Set when the domain e-mail is ready; omit from UI and JSON-LD when empty. */
  email: undefined as string | undefined,
  hoursByLocale: {
    ro: 'Luni – vineri, 09:00 – 18:00',
    ru: 'Пн–Пт, 09:00–18:00',
    en: 'Mon–Fri, 09:00–18:00',
  } satisfies Record<Locale, string>,
  addressByLocale: {
    ro: 'str. Armenească 25, of. 13, MD-2012, mun. Chișinău',
    ru: 'ул. Арменяскэ 25, оф. 13, MD-2012, mun. Chișinău',
    en: '25 Armenească St., off. 13, MD-2012, Chișinău',
  } satisfies Record<Locale, string>,
  phoneDisplayByLocale: {
    ro: '060 395 361',
    ru: '+373 60 395 361',
    en: '+373 60 395 361',
  } satisfies Record<Locale, string>,
  mapSearchUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`,
} as const;

export function sitePhoneDisplay(locale: Locale): string {
  return site.phoneDisplayByLocale[locale];
}

export function siteAddress(locale: Locale): string {
  return site.addressByLocale[locale];
}

export function siteHours(locale: Locale): string {
  return site.hoursByLocale[locale];
}