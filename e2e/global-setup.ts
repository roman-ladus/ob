import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const port = Number(process.env.E2E_PORT ?? 4333);
const dataDir = path.join(os.tmpdir(), `ob-pw-${Date.now()}`);
const root = process.cwd();
const entry = path.join(root, 'dist', 'server', 'entry.mjs');
const projectData = path.resolve(root, 'data');

if (path.resolve(dataDir) === projectData) {
  throw new Error(
    'Tests must not use the project data/ directory. Set OB_DATA_DIR to a temporary folder.',
  );
}

async function waitFor(url: string, ms = 90_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const res = await fetch(url, { redirect: 'manual' });
      if (res.status < 500) return;
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Server did not start: ${url}`);
}

export default async function globalSetup() {
  if (!fs.existsSync(entry)) {
    throw new Error('Run npm run build before test:e2e');
  }

  const proc: ChildProcess = spawn(process.execPath, [entry], {
    cwd: root,
    env: {
      PATH: process.env.PATH ?? '',
      SystemRoot: process.env.SystemRoot ?? '',
      NODE_ENV: 'production',
      PORT: String(port),
      HOST: 'localhost',
      SITE_URL: `http://localhost:${port}`,
      OB_DATA_DIR: dataDir,
      PLAYWRIGHT_TEST: '1',
      OB_TEST: '1',
      ADMIN_USERNAME: 'ciadmin',
      ADMIN_PASSWORD: 'ci-admin-pass-12345',
      SESSION_SECRET: 'e2e-playwright-secret-32-characters',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const meta = { pid: proc.pid, port, dataDir };
  fs.writeFileSync(path.join(root, 'e2e', '.server-meta.json'), JSON.stringify(meta));

  await waitFor(`http://localhost:${port}/admin/login/`);
}