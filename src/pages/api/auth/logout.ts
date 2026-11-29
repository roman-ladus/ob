import type { APIRoute } from 'astro';
import { SESSION_COOKIE, destroySession } from '../../../lib/auth';
import { guardOrigin, json, requireUser } from '../../../lib/admin';
import { loadEnv } from '../../../lib/env';

export const POST: APIRoute = async (context) => {
  const blocked = guardOrigin(context, loadEnv().SITE_URL);
  if (blocked) return blocked;

  const user = requireUser(context);
  const token = context.cookies.get(SESSION_COOKIE)?.value;
  if (token) await destroySession(token);

  context.cookies.delete(SESSION_COOKIE, { path: '/' });

  return json({ ok: true, redirect: '/admin/login/', as: user.username });
};