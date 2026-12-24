import type { APIRoute } from 'astro';
import { and, eq, ne } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../../../../db/client';
import { posts, translations } from '../../../../../db/schema';
import { sanitizeArticleHtml } from '../../../../../lib/sanitize';
import { slugifyTitle } from '../../../../../lib/slug';
import { guardOrigin, json, jsonError, requireUser } from '../../../../../lib/admin';
import { loadEnv } from '../../../../../lib/env';
import { deleteImagesOnlyIn } from '../../../../../lib/translation-assets';
import { wordCountFromHtml } from '../../../../../lib/word-count';

const schema = z.object({
  lang: z.enum(['ro', 'ru', 'en']),
  title: z.string().min(1).max(300),
  excerpt: z.string().min(1).max(500),
  slug: z.string().min(1).max(120).optional(),
  html: z.string().min(1),
  sourceFilename: z.string().max(260).optional().nullable(),
  coverAlt: z.string().max(500).optional().nullable(),
});

function wordCount(html: string): number {
  return wordCountFromHtml(html);
}

export const PUT: APIRoute = async (context) => {
  const blocked = guardOrigin(context, loadEnv().SITE_URL);
  if (blocked) return blocked;
  const auth = requireUser(context);
  if (auth instanceof Response) return auth;
  const user = auth;

  const postId = Number(context.params.id);
  if (!Number.isInteger(postId) || postId < 1) {
    return jsonError('ID articol invalid.', 400);
  }

  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    return jsonError('Cerere invalidă.', 400);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError('Completați toate câmpurile traducerii.', 400);

  const db = getDb();
  const post = (await db.select().from(posts).where(eq(posts.id, postId)).limit(1))[0];
  if (!post) return jsonError('Articol negăsit.', 404);

  const { lang, title, excerpt, html, sourceFilename, coverAlt } = parsed.data;
  const slug = (parsed.data.slug?.trim() || slugifyTitle(title)).slice(0, 120);

  const dup = await db
    .select({ id: translations.id })
    .from(translations)
    .where(and(eq(translations.lang, lang), eq(translations.slug, slug), ne(translations.postId, postId)))
    .limit(1);
  if (dup.length) {
    return jsonError('Acest URL (slug) este deja folosit pentru această limbă.', 409);
  }

  let siteHost = 'localhost';
  try {
    siteHost = new URL(loadEnv().SITE_URL).host;
  } catch {
    /* ignore */
  }
  const safeHtml = sanitizeArticleHtml(html, siteHost);
  const wc = wordCount(safeHtml);
  const now = new Date();

  const existing = await db
    .select()
    .from(translations)
    .where(and(eq(translations.postId, postId), eq(translations.lang, lang)))
    .limit(1);

  if (existing[0]) {
    await db
      .update(translations)
      .set({
        title,
        excerpt,
        slug,
        html: safeHtml,
        sourceFilename: sourceFilename ?? existing[0].sourceFilename,
        coverAlt: coverAlt !== undefined ? coverAlt : existing[0].coverAlt,
        wordCount: wc,
        updatedAt: now,
        updatedBy: user.id,
      })
      .where(eq(translations.id, existing[0].id));
  } else {
    await db.insert(translations).values({
      postId,
      lang,
      title,
      excerpt,
      slug,
      html: safeHtml,
      sourceFilename: sourceFilename ?? null,
      coverAlt: coverAlt ?? null,
      wordCount: wc,
      createdAt: now,
      updatedAt: now,
      updatedBy: user.id,
    });
  }

  await db.update(posts).set({ updatedBy: user.id, updatedAt: now }).where(eq(posts.id, postId));

  return json({ ok: true, slug, wordCount: wc });
};

export const DELETE: APIRoute = async (context) => {
  const blocked = guardOrigin(context, loadEnv().SITE_URL);
  if (blocked) return blocked;
  const auth = requireUser(context);
  if (auth instanceof Response) return auth;
  const user = auth;

  const postId = Number(context.params.id);
  if (!Number.isInteger(postId) || postId < 1) {
    return jsonError('ID articol invalid.', 400);
  }

  const lang = context.url.searchParams.get('lang');
  if (lang !== 'ro' && lang !== 'ru' && lang !== 'en') {
    return jsonError('Limba este invalidă.', 400);
  }

  const db = getDb();
  const post = (await db.select().from(posts).where(eq(posts.id, postId)).limit(1))[0];
  if (!post) return jsonError('Articol negăsit.', 404);

  const allTr = await db.select().from(translations).where(eq(translations.postId, postId));
  const target = allTr.find((t) => t.lang === lang);
  if (!target) return jsonError('Versiunea lingvistică nu există.', 404);

  if (post.status === 'published' && allTr.length <= 1) {
    return jsonError(
      'Nu puteți șterge singura versiune a unui articol publicat. Retrageți articolul sau ștergeți-l complet.',
      400,
    );
  }

  const otherHtmls = allTr.filter((t) => t.lang !== lang).map((t) => t.html);
  deleteImagesOnlyIn(target.html, otherHtmls);

  await db.delete(translations).where(eq(translations.id, target.id));
  await db
    .update(posts)
    .set({ updatedAt: new Date(), updatedBy: user.id })
    .where(eq(posts.id, postId));

  return json({ ok: true });
};