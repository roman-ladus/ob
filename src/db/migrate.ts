import fs from 'node:fs';
import path from 'node:path';
import { getSqlite, DATA_DIR, DB_PATH } from './client';
import { CATEGORY_IDS } from '../data/categories-db';
import { wordCountFromHtml } from '../lib/word-count';

const LATEST_SCHEMA_VERSION = 5;
const PRE_MIGRATE_KEEP = 5;

const MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  username_lower TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'editor')),
  active INTEGER NOT NULL DEFAULT 1,
  must_change_password INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  last_login_at INTEGER
);

CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user_id ON sessions(user_id);

CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at INTEGER,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS translations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  lang TEXT NOT NULL CHECK (lang IN ('ro', 'ru', 'en')),
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  html TEXT NOT NULL,
  source_filename TEXT,
  word_count INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE(post_id, lang),
  UNIQUE(lang, slug)
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  area TEXT,
  body TEXT NOT NULL,
  lang TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  read_at INTEGER
);

CREATE TABLE IF NOT EXISTS login_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL,
  attempted_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS login_attempts_key ON login_attempts(key);

CREATE TABLE IF NOT EXISTS schema_migrations (
  id INTEGER PRIMARY KEY,
  version INTEGER NOT NULL
);
`;

/** Map post categories outside CATEGORY_IDS to civil (logs count). */
export function normalizeInvalidPostCategories(db: ReturnType<typeof getSqlite>): number {
  const placeholders = CATEGORY_IDS.map(() => '?').join(', ');
  const info = db
    .prepare(
      `UPDATE posts SET category = 'civil' WHERE category NOT IN (${placeholders})`,
    )
    .run(...CATEGORY_IDS);
  return info.changes;
}

function prunePreMigrateBackups(backupsDir: string) {
  const files = fs
    .readdirSync(backupsDir)
    .filter((f) => f.startsWith('pre-migrate-') && f.endsWith('.db'))
    .sort()
    .reverse();
  for (const f of files.slice(PRE_MIGRATE_KEEP)) {
    fs.unlinkSync(path.join(backupsDir, f));
  }
}

function backupBeforeDestructiveMigration() {
  if (!fs.existsSync(DB_PATH)) return;
  const backupsDir = path.join(DATA_DIR, 'backups');
  fs.mkdirSync(backupsDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dest = path.join(backupsDir, `pre-migrate-${stamp}.db`);
  const src = getSqlite();
  src.pragma('wal_checkpoint(TRUNCATE)');
  fs.copyFileSync(DB_PATH, dest);
  prunePreMigrateBackups(backupsDir);
  console.log(`Copie de siguranță înainte de migrare: ${dest}`);
}

export function runMigrations() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const dbExisted = fs.existsSync(DB_PATH);
  const db = getSqlite();
  db.exec(MIGRATION_SQL);
  const row = db.prepare('SELECT version FROM schema_migrations WHERE id = 1').get() as
    | { version: number }
    | undefined;
  let version = row?.version ?? 0;
  if (dbExisted && version < LATEST_SCHEMA_VERSION) {
    backupBeforeDestructiveMigration();
  }
  if (!row) {
    db.prepare('INSERT INTO schema_migrations (id, version) VALUES (1, 1)').run();
    version = 1;
  }
  if (version < 2) {
    db.prepare("UPDATE posts SET category = 'civil' WHERE category = 'succesiuni'").run();
    const cols = db.prepare('PRAGMA table_info(messages)').all() as { name: string }[];
    if (!cols.some((c) => c.name === 'interest')) {
      db.exec('ALTER TABLE messages ADD COLUMN interest TEXT');
    }
    db.prepare('UPDATE schema_migrations SET version = 2 WHERE id = 1').run();
    version = 2;
  }
  if (version < 3) {
    const postCols = db.prepare('PRAGMA table_info(posts)').all() as { name: string }[];
    if (!postCols.some((c) => c.name === 'cover_hash')) {
      db.exec('ALTER TABLE posts ADD COLUMN cover_hash TEXT');
    }
    if (!postCols.some((c) => c.name === 'focal_x')) {
      db.exec('ALTER TABLE posts ADD COLUMN focal_x INTEGER NOT NULL DEFAULT 50');
    }
    if (!postCols.some((c) => c.name === 'focal_y')) {
      db.exec('ALTER TABLE posts ADD COLUMN focal_y INTEGER NOT NULL DEFAULT 50');
    }
    const trCols = db.prepare('PRAGMA table_info(translations)').all() as { name: string }[];
    if (!trCols.some((c) => c.name === 'cover_alt')) {
      db.exec('ALTER TABLE translations ADD COLUMN cover_alt TEXT');
    }
    db.prepare('UPDATE schema_migrations SET version = 3 WHERE id = 1').run();
    version = 3;
  }
  if (version < 4) {
    const changed = normalizeInvalidPostCategories(db);
    if (changed > 0) {
      console.warn(
        `[migrate] Normalized ${changed} post row(s) with unknown category to "civil".`,
      );
    }
    db.prepare('UPDATE schema_migrations SET version = 4 WHERE id = 1').run();
    version = 4;
  }
  if (version < 5) {
    const rows = db.prepare('SELECT id, html FROM translations').all() as {
      id: number;
      html: string;
    }[];
    const upd = db.prepare('UPDATE translations SET word_count = ? WHERE id = ?');
    for (const row of rows) {
      upd.run(wordCountFromHtml(row.html), row.id);
    }
    db.prepare('UPDATE schema_migrations SET version = 5 WHERE id = 1').run();
  }
}