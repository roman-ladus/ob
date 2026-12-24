import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import path from 'node:path';
import { DATA_DIR } from '../../../../../db/client';
import { getDb } from '../../../../../db/client';
import { posts } from '../../../../../db/schema';
import {
  assertCoverMime,
  deleteCoverFiles,
  processCoverBuffer,
  processCoverFromPath,
} from '../../../../../lib/cover-image';
import { guardOrigin, json, jsonError, requireUser } from '../../../../../lib/admin';
import { loadEnv } from '../../../../../lib/env';

export const POST: APIRoute = async (context) => {
  const blocked = guardOrigin(context, loadEnv().SITE_URL);
  if (blocked) return blocked;
  const auth = requireUser(context);
  if (auth instanceof Response) return auth;

  const postId = Number(context.params.id);
  if (!Number.isInteger(postId) || postId < 1) {
    return jsonError('ID articol invalid.', 400);
  }

  const db = getDb();
  const post = (await db.select().from(posts).where(eq(posts.id, postId)).limit(1))[0];
  if (!post) return jsonError('Articol negăsit.', 404);

  let form: FormData;
  try {
    form = await context.request.formData();
  } catch {
    return jsonError('Nu am putut citi imaginea.', 400);
  }

  const fromDocx = form.get('fromUpload');
  if (typeof fromDocx === 'string' && fromDocx.startsWith(`/uploads/${postId}/`)) {
    const rel = fromDocx.slice(`/uploads/${postId}/`.length);
    if (rel.includes('..')) return jsonError('Cale invalidă.', 400);
    const abs = path.join(DATA_DIR, 'uploads', String(postId), rel);
    try {
      const processed = await processCoverFromPath(abs, postId, {
        replaceHash: post.coverHash,
      });
      await db
        .update(posts)
        .set({
          coverHash: processed.hash,
          updatedAt: new Date(),
          updatedBy: auth.id,
        })
        .where(eq(posts.id, postId));
      return json({ ok: true, ...processed });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Imaginea nu a putut fi procesată.';
      return jsonError(msg, 422);
    }
  }

  const file = form.get('file');
  if (!(file instanceof File)) return jsonError('Lipsește imaginea.', 400);
  if (!assertCoverMime(file.type, file.name)) {
    return jsonError('Format acceptat: JPEG, PNG, WebP sau HEIC.', 400);
  }

  const buf = Buffer.from(await file.arrayBuffer());
  try {
    const processed = await processCoverBuffer(buf, postId, { replaceHash: post.coverHash });
    await db
      .update(posts)
      .set({
        coverHash: processed.hash,
        updatedAt: new Date(),
        updatedBy: auth.id,
      })
      .where(eq(posts.id, postId));
    return json({ ok: true, ...processed });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Imaginea nu a putut fi procesată.';
    return jsonError(msg, 422);
  }
};

export const DELETE: APIRoute = async (context) => {
  const blocked = guardOrigin(context, loadEnv().SITE_URL);
  if (blocked) return blocked;
  const auth = requireUser(context);
  if (auth instanceof Response) return auth;

  const postId = Number(context.params.id);
  if (!Number.isInteger(postId) || postId < 1) {
    return jsonError('ID articol invalid.', 400);
  }

  const db = getDb();
  const post = (await db.select().from(posts).where(eq(posts.id, postId)).limit(1))[0];
  if (!post) return jsonError('Articol negăsit.', 404);

  deleteCoverFiles(postId, post.coverHash);
  await db
    .update(posts)
    .set({
      coverHash: null,
      focalX: 50,
      focalY: 50,
      updatedAt: new Date(),
      updatedBy: auth.id,
    })
    .where(eq(posts.id, postId));

  return json({ ok: true });
};