import type { APIRoute } from 'astro';
import { LOCALES, type Locale } from '../i18n/types';
import { localizedPath } from '../lib/paths';
import { listPublishedForLang } from '../lib/posts';
import { url } from '../lib/url';

const STATIC: Record<Locale, string[]> = {
  ro: ['', 'despre/', 'domenii/', 'blog/', 'contact/'],
  ru: ['', 'despre/', 'domenii/', 'blog/', 'contact/'],
  en: ['', 'despre/', 'domenii/', 'blog/', 'contact/'],
};

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.toString().replace(/\/$/, '') ?? '';
  const urls: string[] = [];
  for (const locale of LOCALES) {
    for (const seg of STATIC[locale]) {
      const p = localizedPath(locale, `/${seg}`);
      urls.push(`${origin}${url(p)}`);
    }
    for (const post of await listPublishedForLang(locale)) {
      urls.push(`${origin}${url(localizedPath(locale, `/blog/${post.slug}/`))}`);
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
