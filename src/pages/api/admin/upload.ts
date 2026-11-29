import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { getDb } from '../../../db/client';
import { posts } from '../../../db/schema';
import { convertDocxBuffer } from '../../../lib/docx';
import { guardOrigin, json, jsonError, requireUser } from '../../../lib/admin';
import { loadEnv } from '../../../lib/env';

import { UPLOAD_MAX_BYTES } from '../../../config/app';

export const POST: APIRoute = async (context) => {
  const blocked = guardOrigin(context, loadEnv().SITE_URL);
  if (blocked) return blocked;

  const auth = requireUser(context);
  if (auth instanceof Response) return auth;

  const postId = Number(context.url.searchParams.get('postId'));
  if (!Number.isInteger(postId) || postId < 1) {
    return jsonError('ID articol invalid.', 400);
  }

  const db = getDb();
  const row = (await db.select().from(posts).where(eq(posts.id, postId)).limit(1))[0];
  if (!row) return jsonError('Articol negăsit.', 404);

  let form: FormData;
  try {
    form = await context.request.formData();
  } catch {
    return jsonError('Nu am putut citi fișierul.', 400);
  }

  const file = form.get('file');
  if (!(file instanceof File)) return jsonError('Lipsește fișierul .docx.', 400);
  if (!/\.docx$/i.test(file.name)) {
    return jsonError('Alegeți un fișier .docx.', 400);
  }

  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length > UPLOAD_MAX_BYTES) return jsonError('Fișierul este prea mare (max. 15 MB).', 400);

  const env = loadEnv();
  let siteHost: string;
  try {
    siteHost = new URL(env.SITE_URL).host;
  } catch {
    siteHost = env.DOMAIN;
  }

  try {
    const converted = await convertDocxBuffer(buf, postId, siteHost, file.name);
    return json({
      ok: true,
      filename: file.name,
      ...converted,
    });
  } catch {
    return jsonError('Documentul nu a putut fi convertit.', 422);
  }
};
