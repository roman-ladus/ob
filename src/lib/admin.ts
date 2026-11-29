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

export type AuthResult = User | Response;

export function requireUser(context: APIContext): AuthResult {
  const user = context.locals.user;
  if (!user) return jsonError('Neautentificat.', 401);
  return user;
}

export function requireAdmin(context: APIContext): AuthResult {
  const gate = requireUser(context);
  if (gate instanceof Response) return gate;
  if (gate.role !== 'admin') return jsonError('Acces interzis.', 403);
  return gate;
}

export function clientIp(context: APIContext): string {
  const forwarded = context.request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() || '0.0.0.0';
  return context.clientAddress ?? '0.0.0.0';
}

export function guardOrigin(context: APIContext, siteUrl: string): Response | null {
  if (context.locals.user) return null;
  try {
    assertOrigin(context, siteUrl);
    return null;
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}