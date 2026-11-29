import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import Database from 'better-sqlite3';

const DATA = path.join(process.cwd(), 'data');
const BACKUPS = path.join(DATA, 'backups');
const DB = path.join(DATA, 'site.db');

function pruneOld() {
  const files = fs
    .readdirSync(BACKUPS)
    .filter((f) => f.endsWith('.tar.gz'))
    .sort()
    .reverse();
  for (const f of files.slice(14)) {
    fs.unlinkSync(path.join(BACKUPS, f));
  }
}

function main() {
  if (!fs.existsSync(DB)) {
    console.error('No database at', DB);
    process.exit(1);
  }
  fs.mkdirSync(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dbCopy = path.join(BACKUPS, `site-${stamp}.db`);
  const src = new Database(DB);
  src.backup(dbCopy);
  src.close();
  const archive = path.join(BACKUPS, `backup-${stamp}.tar.gz`);
  const uploads = path.join(DATA, 'uploads');
  const args = ['-czf', archive, '-C', DATA, path.basename(dbCopy)];
  if (fs.existsSync(uploads)) {
    execFileSync(
      'tar',
      ['-czf', archive, '-C', DATA, 'uploads', path.basename(dbCopy)],
      { stdio: 'inherit' },
    );
  } else {
    execFileSync('tar', args, { stdio: 'inherit' });
  }
  fs.unlinkSync(dbCopy);
  pruneOld();
  console.log('Backup written:', archive);
}

main();