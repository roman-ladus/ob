/**
 * Full-page screenshots for main vs branch visual parity.
 * PARITY_DIR=output folder (required). Example:
 *   PARITY_DIR=e2e/parity/main npm run test:e2e -- e2e/parity-capture.spec.ts
 */
import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { ADMIN_USER, authState } from './auth';

const OUT = process.env.PARITY_DIR;
const parity = OUT ? test.describe : test.describe.skip;

const publicRoutes = [
  '/',
  '/ru/',
  '/en/',
  '/contact/',
  '/ru/contact/',
  '/en/contact/',
  '/despre/',
  '/ru/despre/',
  '/en/despre/',
  '/domenii/',
  '/ru/domenii/',
  '/en/domenii/',
  '/blog/',
  '/ru/blog/',
  '/en/blog/',
] as const;

const adminRoutes = [
  '/admin/login/',
  '/admin/articles/',
  '/admin/messages/',
  '/admin/users/',
  '/admin/account/',
] as const;

function slug(route: string): string {
  return route.replace(/\//g, '_').replace(/^_/, '') || 'home';
}

async function loginAdmin(page: import('@playwright/test').Page) {
  await page.goto('/admin/login/');
  await page.getByLabel('Utilizator').fill(ADMIN_USER);
  await page.getByLabel('Parolă').fill(authState.password);
  await page.getByRole('button', { name: 'Intră în panou' }).click();
  await page.waitForURL(/\/admin\/(articles|change-password)\//, { timeout: 20_000 });
  if (page.url().includes('change-password')) {
    authState.password = 'CiAdminPass12345';
    await page.locator('#new-password').fill(authState.password);
    await page.locator('#new-password2').fill(authState.password);
    await page.getByRole('button', { name: 'Salvează și continuă' }).click();
    await page.waitForURL(/\/admin\/articles\//, { timeout: 20_000 });
  }
}

parity('parity capture', () => {
  test.beforeAll(() => {
    if (OUT) fs.mkdirSync(path.resolve(OUT), { recursive: true });
  });

  for (const width of [1366, 390] as const) {
    test.describe(`${width}px public`, () => {
      test.use({
        viewport: width === 390 ? { width: 390, height: 844 } : { width: 1366, height: 900 },
        hasTouch: width === 390,
      });

      for (const route of publicRoutes) {
        test(route, async ({ page }) => {
          await page.goto(route);
          await page.waitForLoadState('networkidle');
          await page.evaluate(() => document.fonts.ready);
          await page.screenshot({
            path: path.join(OUT!, `public-${slug(route)}-${width}.png`),
            fullPage: true,
          });
        });
      }
    });
  }

  for (const width of [1366, 390] as const) {
    test.describe(`${width}px admin`, () => {
      test.use({
        viewport: width === 390 ? { width: 390, height: 844 } : { width: 1366, height: 900 },
        hasTouch: width === 390,
      });

      test('admin routes', async ({ page }) => {
        if (width === 390) {
          await page.goto('/admin/login/');
          await page.evaluate(() => document.fonts.ready);
          await page.screenshot({
            path: path.join(OUT!, `admin-login-${width}.png`),
            fullPage: true,
          });
        }
        await loginAdmin(page);
        for (const route of adminRoutes) {
          if (route === '/admin/login/') continue;
          await page.goto(route);
          await page.waitForLoadState('networkidle');
          await page.evaluate(() => document.fonts.ready);
          await page.screenshot({
            path: path.join(OUT!, `admin-${slug(route)}-${width}.png`),
            fullPage: true,
          });
        }
      });
    });
  }
});
