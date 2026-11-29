import type { APIContext } from 'astro';
import type { User } from '../db/schema';
import { assertOrigin } from './csrf';

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export function jsonError(message: string, status: number): Response {
  return json({ error: message }, status);
}

export function requireUser(context: APIContext): User {
  const user = context.locals.user;
  if (!user) throw jsonError('Neautentificat.', 401);
  return user;
}

export function requireAdmin(context: APIContext): User {
  const user = requireUser(context);
  if (user.role !== 'admin') throw jsonError('Acces interzis.', 403);
  return user;
}

export function clientIp(context: APIContext): string {
  const forwarded = context.request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() || '0.0.0.0';
  return context.clientAddress ?? '0.0.0.0';
}

export function guardOrigin(context: APIContext, siteUrl: string): Response | null {
  try {
    assertOrigin(context, siteUrl);
    return null;
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}