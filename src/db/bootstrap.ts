import { eq, sql } from 'drizzle-orm';
import { getDb } from './client';
import { runMigrations } from './migrate';
import { seedFromMarkdownIfEmpty } from './seed';
import { users } from './schema';
import { hashPassword } from '../lib/auth';

let ready = false;
let bootError: string | null = null;

export function getBootstrapError() {
  return bootError;
}

export async function ensureBootstrap() {
  if (ready) return;
  if (bootError) throw new Error(bootError);

  runMigrations();
  const db = getDb();

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(users);

  if (Number(count) === 0) {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;
    if (!username || !password) {
      bootError =
        'Nu există utilizatori și ADMIN_USERNAME / ADMIN_PASSWORD lipsesc din mediu. Copiați .env.example în .env.';
      console.error(`\n[FATAL] ${bootError}\n`);
      throw new Error(bootError);
    }
    const now = new Date();
    await db.insert(users).values({
      username,
      usernameLower: username.toLowerCase(),
      passwordHash: await hashPassword(password),
      role: 'admin',
      active: true,
      mustChangePassword: true,
      createdAt: now,
    });
    console.log(`[bootstrap] Created preset admin user "${username}" (must change password).`);
  }

  await seedFromMarkdownIfEmpty();
  ready = true;
}

export async function countActiveAdmins(excludeUserId?: number) {
  const db = getDb();
  const rows = await db
    .select({ count: sql<number>`count(*)` })
    .from(users)
    .where(eq(users.role, 'admin'));
  void excludeUserId;
  return Number(rows[0]?.count ?? 0);
}