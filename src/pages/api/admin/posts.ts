import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { DATA_DIR } from '../../../db/client';
import { deleteCoverFiles } from '../../../lib/cover-image';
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
  focalX: z.number().min(0).max(100).optional(),
  focalY: z.number().min(0).max(100).optional(),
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
      category: 'civil',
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

  const { id, category, status, publishedAt, focalX, focalY } = parsed.data;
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
      focalX: focalX ?? existing.focalX,
      focalY: focalY ?? existing.focalY,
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
  const id = parsed.data.id;
  const existing = (await db.select().from(posts).where(eq(posts.id, id)).limit(1))[0];
  if (existing?.coverHash) deleteCoverFiles(id, existing.coverHash);
  await db.delete(posts).where(eq(posts.id, id));
  const uploadDir = path.join(DATA_DIR, 'uploads', String(id));
  try {
    fs.rmSync(uploadDir, { recursive: true, force: true });
  } catch {
    /* ignore */
  }
  return json({ ok: true });
};