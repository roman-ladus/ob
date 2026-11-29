import { createHash, randomBytes } from 'node:crypto';
import { hash, verify } from '@node-rs/argon2';
import { and, eq, gt, sql } from 'drizzle-orm';
import { getDb } from '../db/client';
import { users, sessions, loginAttempts } from '../db/schema';
import type { User } from '../db/schema';
import { requireSessionSecret } from './env';

export const SESSION_COOKIE = 'ob_session';
const SESSION_SHORT_MS = 12 * 60 * 60 * 1000;
const SESSION_LONG_MS = 30 * 24 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX = 5;

export async function hashPassword(password: string): Promise<string> {
  return hash(password, { memoryCost: 19456, timeCost: 2, outputLen: 32 });
}

export async function verifyPassword(hashStr: string, password: string): Promise<boolean> {
  try {
    return await verify(hashStr, password);
  } catch {
    return false;
  }
}

function hashToken(token: string): string {
  const secret = requireSessionSecret();
  return createHash('sha256').update(`${secret}:${token}`).digest('hex');
}

export function newSessionToken(): string {
  return randomBytes(32).toString('base64url');
}

export async function createSession(userId: number, remember: boolean) {
  const db = getDb();
  const token = newSessionToken();
  const tokenHash = hashToken(token);
  const now = Date.now();
  const expiresAt = now + (remember ? SESSION_LONG_MS : SESSION_SHORT_MS);
  await db.insert(sessions).values({
    userId,
    tokenHash,
    expiresAt: new Date(expiresAt),
    createdAt: new Date(now),
  });
  return { token, expiresAt };
}

export async function revokeAllSessions(userId: number) {
  const db = getDb();
  await db.delete(sessions).where(eq(sessions.userId, userId));
}

export async function destroySession(token: string) {
  const db = getDb();
  await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
}

export async function getUserFromSession(token: string | undefined): Promise<User | null> {
  if (!token) return null;
  const db = getDb();
  const now = new Date();
  const rows = await db
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, now)))
    .limit(1);
  const row = rows[0];
  if (!row || !row.user.active) return null;
  return row.user;
}

export async function refreshSession(token: string, remember: boolean) {
  const db = getDb();
  const tokenHash = hashToken(token);
  const now = Date.now();
  const expiresAt = now + (remember ? SESSION_LONG_MS : SESSION_SHORT_MS);
  await db
    .update(sessions)
    .set({ expiresAt: new Date(expiresAt) })
    .where(eq(sessions.tokenHash, tokenHash));
}

export async function checkLoginRateLimit(username: string, ip: string): Promise<boolean> {
  const db = getDb();
  const key = `${username.toLowerCase()}|${ip}`;
  const since = Date.now() - LOGIN_WINDOW_MS;
  const count = await db
    .select({ c: sql<number>`count(*)` })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.key, key), gt(loginAttempts.attemptedAt, new Date(since))));
  return Number(count[0]?.c ?? 0) >= LOGIN_MAX;
}

export async function recordLoginFailure(username: string, ip: string) {
  const db = getDb();
  await db.insert(loginAttempts).values({
    key: `${username.toLowerCase()}|${ip}`,
    attemptedAt: new Date(),
  });
}

export function passwordStrengthHint(password: string): string {
  if (password.length < 10) return 'Prea scurt — minim 10 caractere.';
  if (password.length < 14) return 'Acceptabil.';
  return 'Bun.';
}

export function validatePasswordRules(password: string): string | null {
  if (password.length < 10) return 'Parola trebuie să aibă cel puțin 10 caractere.';
  return null;
}