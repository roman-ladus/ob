import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import Database from 'better-sqlite3';

const dataDir = process.env.OB_DATA_DIR
  ? path.resolve(process.env.OB_DATA_DIR)
  : path.join(process.cwd(), 'data');
const dbPath = path.join(dataDir, 'site.db');
const backupsDir = path.join(dataDir, 'backups');

async function main() {
  if (!fs.existsSync(dbPath)) {
    console.error(`No database at ${dbPath}`);
    process.exit(1);
  }

  const rl = readline.createInterface({ input, output });
  const answer = (
    await rl.question(
      'Resetarea șterge baza locală și recreează administratorul din .env. Scrieți YES pentru a continua: ',
    )
  ).trim();
  rl.close();
  if (answer !== 'YES') {
    console.log('Reset anulat.');
    process.exit(0);
  }

  fs.mkdirSync(backupsDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backup = path.join(backupsDir, `pre-reset-${stamp}.db`);
  const db = new Database(dbPath);
  db.pragma('wal_checkpoint(TRUNCATE)');
  db.close();
  fs.copyFileSync(dbPath, backup);
  for (const extra of ['site.db-wal', 'site.db-shm']) {
    const p = path.join(dataDir, extra);
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  fs.unlinkSync(dbPath);
  console.log(`Backup păstrat: ${backup}`);
  console.log('Baza a fost ștearsă. La următoarea pornire, administratorul este recreat din .env.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
