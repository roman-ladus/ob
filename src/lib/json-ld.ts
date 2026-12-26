import { site, siteAddress, siteHours, sitePhoneDisplay } from '../data/site';

export function legalServiceJsonLd(): Record<string, unknown> {
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LegalService',
    name: site.name,
    legalName: site.legalName,
    telephone: site.phoneTel,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.streetAddress,
      postalCode: site.postalCode,
      addressLocality: site.city,
      addressCountry: site.country,
    },
    areaServed: site.country,
    knowsLanguage: ['ro', 'en'],
    openingHours: site.hoursByLocale.ro,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00',
      },
    ],
  };
  if (site.email) ld.email = site.email;
  return ld;
}

/** Visible locality string for contact blocks (locale-specific full address). */
export { sitePhoneDisplay, siteAddress, siteHours };