import { loadDotenvFile } from '../src/lib/dotenv';
loadDotenvFile();

import { eq } from 'drizzle-orm';
import { getDb } from '../src/db/client';
import { runMigrations } from '../src/db/migrate';
import { users } from '../src/db/schema';
import { hashPassword, revokeAllSessions } from '../src/lib/auth';

const username = process.argv[2];
const password = process.argv[3];

if (!username || !password) {
  console.error('Usage: npm run reset-password -- <username> <new-password>');
  process.exit(1);
}

async function main() {
  runMigrations();
  const db = getDb();
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.usernameLower, username.toLowerCase()))
    .limit(1);
  const user = rows[0];
  if (!user) {
    console.error('User not found:', username);
    process.exit(1);
  }
  if (password.length < 10) {
    console.error('Password must be at least 10 characters');
    process.exit(1);
  }
  const hash = await hashPassword(password);
  await db
    .update(users)
    .set({
      passwordHash: hash,
      mustChangePassword: true,
    })
    .where(eq(users.id, user.id));
  await revokeAllSessions(user.id);
  console.log(`Password reset for "${user.username}". User must change it at next login.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
