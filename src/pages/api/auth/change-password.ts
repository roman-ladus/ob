import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../../db/client';
import { users } from '../../../db/schema';
import {
  hashPassword,
  revokeAllSessions,
  validatePasswordRules,
  verifyPassword,
  createSession,
  SESSION_COOKIE,
} from '../../../lib/auth';
import { guardOrigin, json, jsonError, requireUser } from '../../../lib/admin';
import { loadEnv } from '../../../lib/env';

const schema = z.object({
  currentPassword: z.string().min(1).max(200).optional(),
  newPassword: z.string().min(10).max(200),
  remember: z.boolean().optional(),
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

  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError('Date incomplete.', 400);

  const rule = validatePasswordRules(parsed.data.newPassword);
  if (rule) return jsonError(rule, 400);

  const db = getDb();
  const fresh = (
    await db.select().from(users).where(eq(users.id, user.id)).limit(1)
  )[0];
  if (!fresh) return jsonError('Utilizator negăsit.', 404);

  if (!fresh.mustChangePassword) {
    if (!parsed.data.currentPassword) {
      return jsonError('Introduceți parola actuală.', 400);
    }
    if (!(await verifyPassword(fresh.passwordHash, parsed.data.currentPassword))) {
      return jsonError('Parola actuală este incorectă.', 401);
    }
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await db
    .update(users)
    .set({ passwordHash, mustChangePassword: false })
    .where(eq(users.id, user.id));

  await revokeAllSessions(user.id);
  const remember = parsed.data.remember ?? false;
  const { token, expiresAt } = await createSession(user.id, remember);
  context.cookies.set(SESSION_COOKIE, token, {
    path: '/',
    httpOnly: true,
    secure: import.meta.env.PROD,
    sameSite: 'lax',
    expires: new Date(expiresAt),
  });

  return json({ ok: true, redirect: '/admin/articles/' });
};