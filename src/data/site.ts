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
    ro: 'Luni \u2013 vineri, 09:00 \u2013 18:00',
    ru: 'Пн \u2013 Пт, 09:00 \u2013 18:00',
    en: 'Mon \u2013 Fri, 09:00 \u2013 18:00',
  } satisfies Record<Locale, string>,
  hoursPartsByLocale: {
    ro: { days: 'Luni \u2013 vineri,', time: '09:00 \u2013 18:00' },
    ru: { days: 'Пн \u2013 Пт,', time: '09:00 \u2013 18:00' },
    en: { days: 'Mon \u2013 Fri,', time: '09:00 \u2013 18:00' },
  } satisfies Record<Locale, { days: string; time: string }>,
  addressByLocale: {
    ro: 'str. Armenească 25, of. 13, MD-2012, mun. Chișinău',
    ru: 'ул. Арменяскэ 25, оф. 13, MD-2012, mun. Chișinău',
    en: '25 Armenească St., off. 13, MD-2012, Chișinău',
  } satisfies Record<Locale, string>,
  officeLinesByLocale: {
    ro: { line1: 'str. Armenească 25, of. 13', city: 'mun. Chișinău', postal: 'MD-2012' },
    ru: { line1: 'ул. Арменяскэ 25, оф. 13', city: 'mun. Chișinău', postal: 'MD-2012' },
    en: { line1: '25 Armenească St., off. 13', city: 'Chișinău', postal: 'MD-2012' },
  } satisfies Record<Locale, { line1: string; city: string; postal: string }>,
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

export function siteOfficeLines(locale: Locale) {
  return site.officeLinesByLocale[locale];
}

export function siteHoursParts(locale: Locale) {
  return site.hoursPartsByLocale[locale];
}