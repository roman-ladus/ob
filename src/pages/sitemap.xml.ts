import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { getDb } from '../db/client';
import { posts, translations } from '../db/schema';
import { LOCALES, type Locale } from '../i18n/types';
import { localizedPath } from '../lib/paths';

const STATIC: Record<Locale, string[]> = {
  ro: ['', 'despre/', 'domenii/', 'blog/', 'contact/'],
  ru: ['', 'despre/', 'domenii/', 'blog/', 'contact/'],
  en: ['', 'despre/', 'domenii/', 'blog/', 'contact/'],
};

export const GET: APIRoute = async ({ site }) => {
  const base = site?.toString().replace(/\/$/, '') ?? '';
  const db = getDb();
  const articleRows = await db
    .select({ lang: translations.lang, slug: translations.slug })
    .from(translations)
    .innerJoin(posts, eq(posts.id, translations.postId))
    .where(eq(posts.status, 'published'));

  const urls: string[] = [];
  for (const locale of LOCALES) {
    for (const seg of STATIC[locale]) {
      const p = localizedPath(locale, `/${seg}`);
      urls.push(`${base}${p}`);
    }
    for (const row of articleRows.filter((r) => r.lang === locale)) {
      urls.push(`${base}${localizedPath(locale, `/blog/${row.slug}/`)}`);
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
