import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { ADMIN_USER, authState } from './auth';

const ART = path.join(process.cwd(), 'e2e', 'artifacts', 'admin-reference');
const REF_HTML = path.join(process.cwd(), 'docs-reference', 'admin-reference.html');

type Shot = { key: string; hash: string; path: string };

const SCREENS: Shot[] = [
  { key: 'articles', hash: 'articles', path: '/admin/articles/' },
  { key: 'messages', hash: 'messages', path: '/admin/messages/' },
  { key: 'users', hash: 'users', path: '/admin/users/' },
  { key: 'account', hash: 'account', path: '/admin/account/' },
];

async function loginAdmin(page: Page) {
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
    await expect(page).toHaveURL(/\/admin\/articles\//, { timeout: 20_000 });
  }
}

async function shotReference(page: Page, hash: string, width: number, name: string) {
  const fileUrl = `file:///${REF_HTML.replace(/\\/g, '/')}#${hash}`;
  await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
  await page.goto(fileUrl);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(ART, `reference-${name}-${width}.png`), fullPage: true });
}

async function shotApp(page: Page, url: string, width: number, name: string) {
  await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
  await page.goto(url);
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: path.join(ART, `app-${name}-${width}.png`), fullPage: true });
}

test.describe('admin vs design reference', () => {
  test.beforeAll(() => {
    fs.mkdirSync(ART, { recursive: true });
    expect(fs.existsSync(REF_HTML)).toBe(true);
  });

  test('reference and app screenshots for side-by-side compare', async ({ browser }) => {
    const ctx = await browser.newContext();
    const refPage = await ctx.newPage();
    const appPage = await ctx.newPage();
    await loginAdmin(appPage);

    for (const { key, hash, path: appPath } of SCREENS) {
      await shotReference(refPage, hash, 1366, key);
      await shotApp(appPage, appPath, 1366, key);
      await shotReference(refPage, hash, 390, key);
      await shotApp(appPage, appPath, 390, key);
    }

    await shotReference(refPage, 'editor', 1366, 'editor');
    await shotReference(refPage, 'editor', 390, 'editor');

    await appPage.goto('/admin/articles/new');
    await appPage.waitForURL(/\/admin\/articles\/\d+\//);
    await appPage.waitForSelector('body[data-editor-ready="1"]', { timeout: 20_000 });
    await shotApp(appPage, appPage.url(), 1366, 'editor');
    await shotApp(appPage, appPage.url(), 390, 'editor');

    await ctx.close();
  });
});