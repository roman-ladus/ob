import { and, eq, gt, sql } from 'drizzle-orm';
import { getDb } from '../db/client';
import { loginAttempts } from '../db/schema';

const CONTACT_WINDOW_MS = 15 * 60 * 1000;
const CONTACT_MAX = 8;

export async function checkContactRateLimit(ip: string): Promise<boolean> {
  const db = getDb();
  const key = `contact|${ip}`;
  const since = Date.now() - CONTACT_WINDOW_MS;
  const count = await db
    .select({ c: sql<number>`count(*)` })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.key, key), gt(loginAttempts.attemptedAt, new Date(since))));
  return Number(count[0]?.c ?? 0) >= CONTACT_MAX;
}

export async function recordContactAttempt(ip: string) {
  const db = getDb();
  await db.insert(loginAttempts).values({
    key: `contact|${ip}`,
    attemptedAt: new Date(),
  });
}
