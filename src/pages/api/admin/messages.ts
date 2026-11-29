import type { APIRoute } from 'astro';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../../db/client';
import { messages } from '../../../db/schema';
import { guardOrigin, json, jsonError, requireUser } from '../../../lib/admin';
import { loadEnv } from '../../../lib/env';

const actionSchema = z.object({
  id: z.number().int().positive(),
  action: z.enum(['read', 'unread', 'delete']),
});

export const GET: APIRoute = async (context) => {
  const auth = requireUser(context);
  if (auth instanceof Response) return auth;
  const db = getDb();
  const rows = await db.select().from(messages).orderBy(desc(messages.createdAt)).limit(200);
  return json({ messages: rows });
};

export const POST: APIRoute = async (context) => {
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

  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) return jsonError('Acțiune invalidă.', 400);

  const db = getDb();
  const { id, action } = parsed.data;

  if (action === 'delete') {
    await db.delete(messages).where(eq(messages.id, id));
    return json({ ok: true });
  }

  const readAt = action === 'read' ? new Date() : null;
  await db.update(messages).set({ readAt }).where(eq(messages.id, id));
  return json({ ok: true });
};
