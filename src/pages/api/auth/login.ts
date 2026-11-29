import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../../db/client';
import { users } from '../../../db/schema';
import {
  SESSION_COOKIE,
  checkLoginRateLimit,
  createSession,
  recordLoginFailure,
  verifyPassword,
} from '../../../lib/auth';
import { clientIp, guardOrigin, json, jsonError } from '../../../lib/admin';
import { loadEnv } from '../../../lib/env';

const bodySchema = z.object({
  username: z.string().min(1).max(80),
  password: z.string().min(1).max(200),
  remember: z.boolean().optional().default(false),
});

export const POST: APIRoute = async (context) => {
  const blocked = guardOrigin(context, loadEnv().SITE_URL);
  if (blocked) return blocked;

  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    return jsonError('Cerere invalidă.', 400);
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return jsonError('Completați utilizatorul și parola.', 400);

  const { username, password, remember } = parsed.data;
  const ip = clientIp(context);

  if (await checkLoginRateLimit(username, ip)) {
    return jsonError('Prea multe încercări. Așteptați câteva minute.', 429);
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.usernameLower, username.toLowerCase()))
    .limit(1);
  const user = rows[0];

  if (!user?.active || !(await verifyPassword(user.passwordHash, password))) {
    await recordLoginFailure(username, ip);
    return jsonError('Utilizator sau parolă incorectă.', 401);
  }

  const { token, expiresAt } = await createSession(user.id, remember);
  await db
    .update(users)
    .set({ lastLoginAt: new Date() })
    .where(eq(users.id, user.id));

  context.cookies.set(SESSION_COOKIE, token, {
    path: '/',
    httpOnly: true,
    secure: import.meta.env.PROD,
    sameSite: 'lax',
    expires: new Date(expiresAt),
  });

  return json({
    ok: true,
    mustChangePassword: user.mustChangePassword,
    redirect: user.mustChangePassword ? '/admin/change-password/' : '/admin/articles/',
  });
};