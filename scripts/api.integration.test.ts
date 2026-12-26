import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { execSync, spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const entry = path.join(root, 'dist', 'server', 'entry.mjs');

const adminUser = 'itadmin';
const adminPass = 'it-admin-pass-12345';
const sessionSecret = 'integration-test-secret-32-chars';

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => {
      const port = (s.address() as net.AddressInfo).port;
      s.close((err) => (err ? reject(err) : resolve(port)));
    });
    s.on('error', reject);
  });
}

async function waitForServer(base: string, timeoutMs: number) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      const res = await fetch(`${base}/admin/login/`, { redirect: 'manual' });
      if (res.status < 500) return;
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Server did not start at ${base}`);
}

function sessionCookie(res: Response): string {
  const parts = res.headers.getSetCookie?.() ?? [];
  const line = parts.find((c) => c.startsWith('ob_session='));
  if (!line) throw new Error('No session cookie in login response');
  return line.split(';')[0]!;
}

describe('standalone API', () => {
  let proc: ChildProcessWithoutNullStreams | undefined;
  let base = '';
  let dataDir = '';

  beforeAll(async () => {
    if (!fs.existsSync(entry)) {
      execSync('npm run build', { cwd: root, stdio: 'inherit', env: { ...process.env, SITE_URL: 'http://127.0.0.1:4321' } });
    }
    dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ob-it-'));
    if (path.resolve(dataDir) === path.resolve(root, 'data')) {
      throw new Error(
        'Tests must not use the project data/ directory. Set OB_DATA_DIR to a temporary folder.',
      );
    }
    const port = await freePort();
    base = `http://127.0.0.1:${port}`;

    proc = spawn(process.execPath, [entry], {
      cwd: root,
      env: {
        ...process.env,
        NODE_ENV: 'production',
        PORT: String(port),
        HOST: '127.0.0.1',
        SITE_URL: base,
        OB_DATA_DIR: dataDir,
        OB_TEST: '1',
        ADMIN_USERNAME: adminUser,
        ADMIN_PASSWORD: adminPass,
        SESSION_SECRET: sessionSecret,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    await waitForServer(base, 90_000);
  }, 120_000);

  afterAll(async () => {
    if (proc) {
      proc.kill('SIGTERM');
      await new Promise<void>((resolve) => {
        const done = () => resolve();
        proc?.once('exit', done);
        setTimeout(() => {
          proc?.kill('SIGKILL');
          done();
        }, 5_000);
      });
    }
    fs.rmSync(dataDir, { recursive: true, force: true });
  });

  it('POST /api/auth/login without trailing slash — preset admin', async () => {
    const res = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: base },
      body: JSON.stringify({ username: adminUser, password: adminPass, remember: false }),
    });
    expect(res.status).toBe(200);
    const data = (await res.json()) as { ok?: boolean };
    expect(data.ok).toBe(true);
    expect(sessionCookie(res)).toMatch(/^ob_session=/);
  });

  it('POST /api/auth/login — wrong password returns 401 JSON', async () => {
    const res = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: base },
      body: JSON.stringify({ username: adminUser, password: 'wrong-password', remember: false }),
    });
    expect(res.status).toBe(401);
    const data = (await res.json()) as { error?: string };
    expect(data.error).toMatch(/incorectă/i);
  });

  it('admin POST requires session', async () => {
    const unauth = await fetch(`${base}/api/admin/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: base },
      body: JSON.stringify({ action: 'create' }),
    });
    expect(unauth.status).toBe(401);

    const login = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: base },
      body: JSON.stringify({ username: adminUser, password: adminPass, remember: false }),
    });
    const cookie = sessionCookie(login);

    const auth = await fetch(`${base}/api/admin/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: base,
        Cookie: cookie,
      },
      body: JSON.stringify({ action: 'create' }),
    });
    expect(auth.status).toBe(200);
  });

  it('POST /api/contact returns 200', async () => {
    const res = await fetch(`${base}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: base },
      body: JSON.stringify({
        name: 'Test User',
        phone: '+37360000000',
        email: 'test@example.com',
        area: 'civil',
        message: 'Mesaj de test din suită integrare.',
        consent: true,
        company: '',
        lang: 'ro',
      }),
    });
    expect(res.status).toBe(200);
    const data = (await res.json()) as { ok?: boolean };
    expect(data.ok).toBe(true);
  });
});