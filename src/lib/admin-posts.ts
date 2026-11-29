import { and, desc, eq, like, or, sql } from 'drizzle-orm';
import { getDb } from '../db/client';
import { posts, translations } from '../db/schema';
import type { CategoryId } from '../data/categories-db';
import { categoryLabel } from '../data/categories-db';

type AdminPostRow = {
  id: number;
  category: CategoryId;
  categoryLabel: string;
  status: 'draft' | 'published';
  publishedAt: Date | null;
  updatedAt: Date;
  langs: ('ro' | 'ru' | 'en')[];
  titleRo: string | null;
  slugRo: string | null;
};

export async function listPostsForAdmin(opts?: {
  q?: string;
  status?: 'draft' | 'published' | 'all';
  category?: CategoryId | 'all';
}): Promise<AdminPostRow[]> {
  const db = getDb();
  const conditions = [];
  if (opts?.status && opts.status !== 'all') {
    conditions.push(eq(posts.status, opts.status));
  }
  if (opts?.category && opts.category !== 'all') {
    conditions.push(eq(posts.category, opts.category));
  }
  if (opts?.q?.trim()) {
    const pattern = `%${opts.q.trim()}%`;
    conditions.push(
      or(
        like(translations.title, pattern),
        like(translations.excerpt, pattern),
        sql`cast(${posts.id} as text) like ${pattern}`,
      )!,
    );
  }

  const rows = await db
    .select({
      id: posts.id,
      category: posts.category,
      status: posts.status,
      publishedAt: posts.publishedAt,
      updatedAt: posts.updatedAt,
      langs: sql<string | null>`group_concat(distinct ${translations.lang})`,
      titleRo: sql<
        string | null
      >`max(case when ${translations.lang} = 'ro' then ${translations.title} end)`,
      slugRo: sql<
        string | null
      >`max(case when ${translations.lang} = 'ro' then ${translations.slug} end)`,
    })
    .from(posts)
    .leftJoin(translations, eq(translations.postId, posts.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .groupBy(posts.id)
    .orderBy(desc(posts.updatedAt));

  return rows.map((r) => ({
    id: r.id,
    category: r.category as CategoryId,
    categoryLabel: categoryLabel(r.category as CategoryId, 'ro'),
    status: r.status,
    publishedAt: r.publishedAt,
    updatedAt: r.updatedAt,
    langs: (r.langs?.split(',').filter(Boolean) ?? []) as ('ro' | 'ru' | 'en')[],
    titleRo: r.titleRo,
    slugRo: r.slugRo,
  }));
}

export async function getPostWithTranslations(postId: number) {
  const db = getDb();
  const postRows = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
  const post = postRows[0];
  if (!post) return null;
  const trs = await db.select().from(translations).where(eq(translations.postId, postId));
  return { post, translations: trs };
}
