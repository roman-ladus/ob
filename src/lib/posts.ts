import fs from 'node:fs';
import path from 'node:path';
import { and, desc, eq, like, or } from 'drizzle-orm';
import { getDb } from '../db/client';
import { posts, translations } from '../db/schema';
import type { Locale } from '../i18n/types';
import { categoryLabel, isCategoryId, type CategoryId } from '../data/categories-db';
import { isDemoStatic } from './demo-mode';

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
  coverHash: string | null;
  focalX: number;
  focalY: number;
  coverAlt: string | null;
};

type DemoTranslation = {
  lang: Locale;
  title: string;
  slug: string;
  excerpt: string;
  html: string;
  wordCount: number;
  coverAlt: string | null;
};

type DemoPost = {
  id: number;
  category: string;
  status: 'draft' | 'published';
  publishedAt: string | null;
  coverHash: string | null;
  focalX: number;
  focalY: number;
  translations: DemoTranslation[];
};

type DemoContent = { posts: DemoPost[] };

type ArticleRow = {
  post: {
    id: number;
    category: string;
    status: 'draft' | 'published';
    publishedAt: Date | null;
    coverHash: string | null;
    focalX: number;
    focalY: number;
  };
  tr: {
    lang: Locale;
    title: string;
    slug: string;
    excerpt: string;
    html: string;
    wordCount: number;
    coverAlt: string | null;
  };
};

let demoCache: DemoContent | null = null;

function demoContentPath(): string {
  return path.join(process.cwd(), 'demo', 'content.json');
}

function loadDemoContent(): DemoContent {
  if (demoCache) return demoCache;
  const file = demoContentPath();
  if (!fs.existsSync(file)) {
    throw new Error(`Demo content missing: ${file}. Run npm run export:demo.`);
  }
  demoCache = JSON.parse(fs.readFileSync(file, 'utf8')) as DemoContent;
  return demoCache;
}

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  return value instanceof Date ? value : new Date(value);
}

function demoPublicPosts(locale: Locale, opts?: { category?: string; q?: string }): PublicPost[] {
  const out: PublicPost[] = [];
  for (const post of loadDemoContent().posts) {
    if (post.status !== 'published') continue;
    const tr = post.translations.find((t) => t.lang === locale);
    if (!tr) continue;
    if (!isCategoryId(post.category)) continue;
    if (opts?.category && opts.category !== 'Toate' && post.category !== opts.category) continue;
    if (opts?.q) {
      const hay = `${tr.title} ${tr.excerpt}`.toLowerCase();
      if (!hay.includes(opts.q.toLowerCase())) continue;
    }
    out.push({
      id: post.id,
      category: post.category,
      categoryLabel: categoryLabel(post.category, locale),
      publishedAt: toDate(post.publishedAt),
      title: tr.title,
      slug: tr.slug,
      excerpt: tr.excerpt,
      wordCount: tr.wordCount,
      lang: locale,
      coverHash: post.coverHash,
      focalX: post.focalX,
      focalY: post.focalY,
      coverAlt: tr.coverAlt,
    });
  }
  out.sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0));
  return out;
}

export async function listPublishedForLang(
  locale: Locale,
  opts?: { category?: string; q?: string },
): Promise<PublicPost[]> {
  if (isDemoStatic()) return demoPublicPosts(locale, opts);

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
      coverHash: posts.coverHash,
      focalX: posts.focalX,
      focalY: posts.focalY,
      coverAlt: translations.coverAlt,
    })
    .from(posts)
    .innerJoin(translations, eq(translations.postId, posts.id))
    .where(and(...conditions))
    .orderBy(desc(posts.publishedAt));

  const out: PublicPost[] = [];
  for (const r of rows) {
    try {
      if (!isCategoryId(r.category)) {
        console.warn(
          `[posts] Skipping published post id=${r.id} (unknown category "${r.category}").`,
        );
        continue;
      }
      out.push({
        ...r,
        category: r.category,
        categoryLabel: categoryLabel(r.category, locale),
        publishedAt: r.publishedAt,
        lang: r.lang as Locale,
      });
    } catch (err) {
      console.warn(`[posts] Skipping published post id=${r.id}:`, err);
    }
  }
  return out;
}

export async function getTranslationBySlug(
  locale: Locale,
  slug: string,
  opts?: { includeDraft?: boolean; viewerUser?: boolean },
): Promise<ArticleRow | null> {
  if (isDemoStatic()) {
    for (const post of loadDemoContent().posts) {
      const tr = post.translations.find((t) => t.lang === locale && t.slug === slug);
      if (!tr) continue;
      if (post.status !== 'published' && !opts?.viewerUser) return null;
      return {
        post: {
          id: post.id,
          category: post.category,
          status: post.status,
          publishedAt: toDate(post.publishedAt),
          coverHash: post.coverHash,
          focalX: post.focalX,
          focalY: post.focalY,
        },
        tr,
      };
    }
    return null;
  }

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
  return row as ArticleRow;
}

export async function getAlternateTranslations(postId: number) {
  if (isDemoStatic()) {
    const post = loadDemoContent().posts.find((p) => p.id === postId);
    return (post?.translations ?? []).map((tr) => ({
      lang: tr.lang,
      slug: tr.slug,
      title: tr.title,
    }));
  }
  const db = getDb();
  return db
    .select()
    .from(translations)
    .where(eq(translations.postId, postId));
}

export function readingMinutes(wordCount: number): number {
  return Math.max(1, Math.ceil(wordCount / 200));
}
