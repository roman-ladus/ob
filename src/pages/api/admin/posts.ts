import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { CATEGORY_IDS } from '../../../data/categories-db';
import { getDb } from '../../../db/client';
import { posts, translations } from '../../../db/schema';
import { guardOrigin, json, jsonError, requireUser } from '../../../lib/admin';
import { loadEnv } from '../../../lib/env';

const patchSchema = z.object({
  id: z.number().int().positive(),
  category: z.enum([...CATEGORY_IDS]).optional(),
  status: z.enum(['draft', 'published']).optional(),
  publishedAt: z.union([z.string(), z.null()]).optional(),
});

const deleteSchema = z.object({
  id: z.number().int().positive(),
});

const createSchema = z.object({
  action: z.literal('create').optional(),
});

export const POST: APIRoute = async (context) => {
  const blocked = guardOrigin(context, loadEnv().SITE_URL);
  if (blocked) return blocked;
  const auth = requireUser(context);
  if (auth instanceof Response) return auth;
  const user = auth;

  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    return jsonError('Cerere invalidă.', 400);
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return jsonError('Acțiune necunoscută.', 400);

  const now = new Date();
  const db = getDb();
  const inserted = await db
    .insert(posts)
    .values({
      category: 'familie',
      status: 'draft',
      createdBy: user.id,
      updatedBy: user.id,
      createdAt: now,
      updatedAt: now,
    })
    .returning({ id: posts.id });

  const id = inserted[0]?.id;
  if (!id) return jsonError('Nu am putut crea articolul.', 500);

  return json({ ok: true, id });
};

export const PATCH: APIRoute = async (context) => {
  const blocked = guardOrigin(context, loadEnv().SITE_URL);
  if (blocked) return blocked;
  const auth = requireUser(context);
  if (auth instanceof Response) return auth;
  const user = auth;

  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    return jsonError('Cerere invalidă.', 400);
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return jsonError('Date invalide.', 400);

  const { id, category, status, publishedAt } = parsed.data;
  const db = getDb();
  const existing = (await db.select().from(posts).where(eq(posts.id, id)).limit(1))[0];
  if (!existing) return jsonError('Articol negăsit.', 404);

  if (status === 'published') {
    const tr = await db
      .select()
      .from(translations)
      .where(eq(translations.postId, id))
      .limit(1);
    if (!tr.length) {
      return jsonError('Adăugați cel puțin o traducere înainte de publicare.', 400);
    }
  }

  const now = new Date();
  let pub: Date | null | undefined;
  if (publishedAt === undefined) {
    pub =
      status === 'published' && !existing.publishedAt ? now : existing.publishedAt;
  } else if (publishedAt === null) {
    pub = null;
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(publishedAt)) {
    pub = new Date(`${publishedAt}T12:00:00`);
  } else {
    pub = new Date(publishedAt);
  }
  if (status === 'published' && !pub) pub = now;

  await db
    .update(posts)
    .set({
      category: category ?? existing.category,
      status: status ?? existing.status,
      publishedAt: pub,
      updatedBy: user.id,
      updatedAt: now,
    })
    .where(eq(posts.id, id));

  return json({ ok: true });
};

export const DELETE: APIRoute = async (context) => {
  const blocked = guardOrigin(context, loadEnv().SITE_URL);
  if (blocked) return blocked;
  const auth = requireUser(context);
  if (auth instanceof Response) return auth;

  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    return jsonError('Cerere invalidă.', 400);
  }

  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) return jsonError('ID invalid.', 400);

  const db = getDb();
  await db.delete(posts).where(eq(posts.id, parsed.data.id));
  return json({ ok: true });
};