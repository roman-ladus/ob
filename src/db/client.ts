import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

const PROJECT_DATA_DIR = path.resolve(process.cwd(), 'data');

const DATA_DIR = process.env.OB_DATA_DIR
  ? path.resolve(process.env.OB_DATA_DIR)
  : PROJECT_DATA_DIR;
const DB_PATH = path.join(DATA_DIR, 'site.db');

function isTestRunner(): boolean {
  return (
    process.env.VITEST === 'true' ||
    process.env.VITEST === '1' ||
    process.env.OB_TEST === '1' ||
    process.env.PLAYWRIGHT_TEST === '1'
  );
}

export function assertTestDataDirIsolated() {
  if (!isTestRunner()) return;
  if (path.resolve(DATA_DIR) === PROJECT_DATA_DIR) {
    throw new Error(
      'Tests must not use the project data/ directory. Set OB_DATA_DIR to a temporary folder.',
    );
  }
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const uploads = path.join(DATA_DIR, 'uploads');
  if (!fs.existsSync(uploads)) fs.mkdirSync(uploads, { recursive: true });
  const backups = path.join(DATA_DIR, 'backups');
  if (!fs.existsSync(backups)) fs.mkdirSync(backups, { recursive: true });
}

let sqlite: Database.Database | null = null;
let db: ReturnType<typeof drizzle<typeof schema>> | null = null;
let loggedDataDir = false;

export function getDb() {
  assertTestDataDirIsolated();
  if (!db) {
    ensureDataDir();
    if (!loggedDataDir) {
      console.log(`Director de date: ${DATA_DIR}`);
      loggedDataDir = true;
    }
    sqlite = new Database(DB_PATH);
    sqlite.pragma('journal_mode = WAL');
    sqlite.pragma('foreign_keys = ON');
    db = drizzle(sqlite, { schema });
  }
  return db;
}

export function getSqlite() {
  getDb();
  return sqlite!;
}

export function closeDb() {
  if (sqlite) {
    sqlite.close();
    sqlite = null;
    db = null;
  }
}

export { DB_PATH, DATA_DIR };
