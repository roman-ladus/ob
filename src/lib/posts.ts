import { and, desc, eq, sql, like, or } from 'drizzle-orm';
import { getDb } from '../db/client';
import { posts, translations, users } from '../db/schema';
import type { Locale } from '../i18n/types';
import { categoryLabel, type CategoryId } from '../data/categories-db';

export type PublicPost = {
  id: number;
  category: CategoryId;
  categoryLabel: string;
  publishedAt: Date | null;
  title: string;
  slug: string;
  excerpt: string;
  wordCount: number;
  lang: Locale;
};

export async function listPublishedForLang(
  locale: Locale,
  opts?: { category?: string; q?: string },
): Promise<PublicPost[]> {
  const db = getDb();
  const conditions = [
    eq(posts.status, 'published'),
    eq(translations.lang, locale),
  ];
  if (opts?.category && opts.category !== 'Toate') {
    conditions.push(eq(posts.category, opts.category));
  }
  if (opts?.q) {
    const pattern = `%${opts.q}%`;
    conditions.push(
      or(like(translations.title, pattern), like(translations.excerpt, pattern))!,
    );
  }
  const rows = await db
    .select({
      id: posts.id,
      category: posts.category,
      publishedAt: posts.publishedAt,
      title: translations.title,
      slug: translations.slug,
      excerpt: translations.excerpt,
      wordCount: translations.wordCount,
      lang: translations.lang,
    })
    .from(posts)
    .innerJoin(translations, eq(translations.postId, posts.id))
    .where(and(...conditions))
    .orderBy(desc(posts.publishedAt));

  return rows.map((r) => ({
    ...r,
    category: r.category as CategoryId,
    categoryLabel: categoryLabel(r.category as CategoryId, locale),
    publishedAt: r.publishedAt,
    lang: r.lang as Locale,
  }));
}

export async function getTranslationBySlug(
  locale: Locale,
  slug: string,
  opts?: { includeDraft?: boolean; viewerUser?: boolean },
) {
  const db = getDb();
  const rows = await db
    .select({
      post: posts,
      tr: translations,
    })
    .from(translations)
    .innerJoin(posts, eq(posts.id, translations.postId))
    .where(and(eq(translations.lang, locale), eq(translations.slug, slug)))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  if (row.post.status !== 'published' && !opts?.viewerUser) return null;
  return row;
}

export async function getAlternateTranslations(postId: number) {
  const db = getDb();
  return db
    .select()
    .from(translations)
    .where(eq(translations.postId, postId));
}

export function readingMinutes(wordCount: number): number {
  return Math.max(1, Math.round(wordCount / 200));
}