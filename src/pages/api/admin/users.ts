import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../../db/client';
import { users } from '../../../db/schema';
import {
  hashPassword,
  validatePasswordRules,
  revokeAllSessions,
} from '../../../lib/auth';
import { guardOrigin, json, jsonError, requireAdmin } from '../../../lib/admin';
import { loadEnv } from '../../../lib/env';

const createSchema = z.object({
  action: z.literal('create'),
  username: z.string().min(2).max(80),
  password: z.string().min(10).max(200),
  role: z.enum(['admin', 'editor']),
});

const updateSchema = z.object({
  action: z.literal('update'),
  id: z.number().int().positive(),
  role: z.enum(['admin', 'editor']).optional(),
  active: z.boolean().optional(),
  resetPassword: z.string().min(10).max(200).optional(),
});

const deleteSchema = z.object({
  action: z.literal('delete'),
  id: z.number().int().positive(),
});

export const GET: APIRoute = async (context) => {
  const auth = requireAdmin(context);
  if (auth instanceof Response) return auth;
  const db = getDb();
  const rows = await db
    .select({
      id: users.id,
      username: users.username,
      role: users.role,
      active: users.active,
      mustChangePassword: users.mustChangePassword,
      createdAt: users.createdAt,
      lastLoginAt: users.lastLoginAt,
    })
    .from(users)
    .orderBy(users.username);
  return json({ users: rows });
};

export const POST: APIRoute = async (context) => {
  const blocked = guardOrigin(context, loadEnv().SITE_URL);
  if (blocked) return blocked;
  const auth = requireAdmin(context);
  if (auth instanceof Response) return auth;
  const admin = auth;

  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    return jsonError('Cerere invalidă.', 400);
  }

  const create = createSchema.safeParse(body);
  if (create.success) {
    const rule = validatePasswordRules(create.data.password);
    if (rule) return jsonError(rule, 400);

    const db = getDb();
    const lower = create.data.username.toLowerCase();
    const exists = await db.select().from(users).where(eq(users.usernameLower, lower)).limit(1);
    if (exists.length) return jsonError('Numele de utilizator există deja.', 409);

    const passwordHash = await hashPassword(create.data.password);
    const now = new Date();
    const row = await db
      .insert(users)
      .values({
        username: create.data.username.trim(),
        usernameLower: lower,
        passwordHash,
        role: create.data.role,
        active: true,
        mustChangePassword: true,
        createdAt: now,
      })
      .returning({ id: users.id });

    return json({ ok: true, id: row[0]?.id });
  }

  const update = updateSchema.safeParse(body);
  if (update.success) {
    if (update.data.id === admin.id && update.data.active === false) {
      return jsonError('Nu vă puteți dezactiva propriul cont.', 400);
    }

    const db = getDb();
    const target = (await db.select().from(users).where(eq(users.id, update.data.id)).limit(1))[0];
    if (!target) return jsonError('Utilizator negăsit.', 404);

    const patch: Partial<typeof users.$inferInsert> = {};
    if (update.data.role) patch.role = update.data.role;
    if (update.data.active !== undefined) patch.active = update.data.active;

    if (update.data.resetPassword) {
      const rule = validatePasswordRules(update.data.resetPassword);
      if (rule) return jsonError(rule, 400);
      patch.passwordHash = await hashPassword(update.data.resetPassword);
      patch.mustChangePassword = true;
      await revokeAllSessions(update.data.id);
    }

    if (Object.keys(patch).length) {
      await db.update(users).set(patch).where(eq(users.id, update.data.id));
    }

    return json({ ok: true });
  }

  const del = deleteSchema.safeParse(body);
  if (del.success) {
    if (del.data.id === admin.id) {
      return jsonError('Nu vă puteți șterge propriul cont.', 400);
    }
    const db = getDb();
    const target = (await db.select().from(users).where(eq(users.id, del.data.id)).limit(1))[0];
    if (!target) return jsonError('Utilizator negăsit.', 404);
    await revokeAllSessions(del.data.id);
    await db.delete(users).where(eq(users.id, del.data.id));
    return json({ ok: true });
  }

  return jsonError('Acțiune necunoscută.', 400);
};