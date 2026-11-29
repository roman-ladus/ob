import fs from 'node:fs';
import path from 'node:path';

export default async function globalTeardown() {
  const metaPath = path.join(process.cwd(), 'e2e', '.server-meta.json');
  if (!fs.existsSync(metaPath)) return;
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as { pid: number };
  try {
    process.kill(meta.pid, 'SIGTERM');
  } catch {
    /* already stopped */
  }
  fs.rmSync(metaPath, { force: true });
}
