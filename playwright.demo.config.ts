import { defineConfig } from '@playwright/test';

const port = Number(process.env.DEMO_PORT ?? 4173);
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1] || 'ob';
const basePath = process.env.BASE_PATH || `/${repoName}/`;

export default defineConfig({
  testDir: 'e2e-demo',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node scripts/serve-demo.mjs',
    url: `http://127.0.0.1:${port}${basePath.endsWith('/') ? basePath : `${basePath}/`}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
