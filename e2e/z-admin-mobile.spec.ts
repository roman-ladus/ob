import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const ART = path.join(process.cwd(), 'e2e', 'artifacts', 'admin');
import { ADMIN_USER, authState } from './auth';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test.beforeAll(() => {
  fs.mkdirSync(ART, { recursive: true });
});

async function loginAdmin(page: Page) {
  await page.goto('/admin/login/');
  await page.getByLabel('Utilizator').fill(ADMIN_USER);
  await page.getByLabel('Parolă').fill(authState.password);
  await page.getByRole('button', { name: 'Intră în panou' }).click();
  const err = page.locator('#login-err');
  const landed = await Promise.race([
    page.waitForURL(/\/admin\/(articles|change-password)\//, { timeout: 20_000 }).then(() => true),
    err.waitFor({ state: 'visible', timeout: 20_000 }).then(() => false),
  ]).catch(() => false);
  if (!landed) {
    authState.password = 'CiAdminPass12345';
    await page.getByLabel('Parolă').fill(authState.password);
    await page.getByRole('button', { name: 'Intră în panou' }).click();
    await page.waitForURL(/\/admin\/(articles|change-password)\//, { timeout: 20_000 });
  }
  if (page.url().includes('change-password')) {
    authState.password = 'CiAdminPass12345';
    await page.locator('#new-password').fill(authState.password);
    await page.locator('#new-password2').fill(authState.password);
    await page.getByRole('button', { name: 'Salvează și continuă' }).click();
    await expect(page).toHaveURL(/\/admin\/articles\//, { timeout: 20_000 });
  }
}

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth + 1,
  );
  expect(overflow).toBe(true);
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: path.join(ART, name), fullPage: true });
}

test.describe('admin mobile', () => {
  test.describe.configure({ mode: 'serial' });

  test('burger menu and admin pages layout', async ({ page }) => {
    await page.goto('/admin/login/');
    await shot(page, 'login-390.png');
    await expect(page).toHaveTitle('Otilia Botnaru');

    await loginAdmin(page);

    await page.goto('/admin/articles/');
    await noHorizontalOverflow(page);
    await shot(page, 'articles-list-390.png');

    await page.getByRole('button', { name: 'Meniu panou' }).click();
    await expect(page.locator('#drawer.open')).toBeVisible();
    await shot(page, 'burger-open-390.png');
    await page.getByRole('navigation', { name: 'Administrare mobil' }).getByRole('link', { name: 'Mesaje' }).click();
    await expect(page).toHaveURL(/\/admin\/messages\//);
    await noHorizontalOverflow(page);
    await shot(page, 'messages-390.png');

    await page.goto('/admin/users/');
    await noHorizontalOverflow(page);
    await shot(page, 'users-390.png');

    await page.goto('/admin/account/');
    await noHorizontalOverflow(page);
    await shot(page, 'account-390.png');

    await page.goto('/admin/articles/new');
    await page.waitForURL(/\/admin\/articles\/\d+\//);
    await page.waitForSelector('body[data-editor-ready="1"]', { timeout: 20_000 });
    await noHorizontalOverflow(page);
    await shot(page, 'editor-390.png');

    const fixtures = path.join(process.cwd(), 'test-fixtures');
    await page.locator('#file').setInputFiles([path.join(fixtures, 'ro.docx')]);
    await expect(page.locator('#upload-summary')).toBeVisible({ timeout: 60_000 });
    await shot(page, 'editor-with-content-390.png');

    await page.locator('#preview-toggle').click();
    await shot(page, 'editor-preview-open-390.png');

    await page.locator('#btn-draft-sticky').click();
    await page.getByText('Ciorna a fost salvată', { exact: false }).waitFor({ timeout: 20_000 }).catch(() => {});
    await page.locator('#btn-publish-sticky').click();
    await page.waitForURL(/\/admin\/articles\/\d+\//, { timeout: 30_000 });
  });

  test('delete confirm on mobile', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/articles/new');
    await page.waitForURL(/\/admin\/articles\/\d+\//);
    await page.waitForSelector('body[data-editor-ready="1"]');

    await page.locator('#btn-delete').click();
    await expect(page.locator('#adm-confirm')).toBeVisible();
    await shot(page, 'confirm-dialog-390.png');
    await page.locator('#adm-confirm-cancel').click();
    await noHorizontalOverflow(page);
  });

  test('desktop admin screenshots 1366', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const page = await ctx.newPage();
    await loginAdmin(page);
    const pages = [
      ['articles', '/admin/articles/'],
      ['messages', '/admin/messages/'],
      ['users', '/admin/users/'],
      ['account', '/admin/account/'],
    ] as const;
    for (const [name, url] of pages) {
      await page.goto(url);
      await shot(page, `${name}-1366.png`);
    }
    await page.goto('/admin/articles/new');
    await page.waitForURL(/\/admin\/articles\/\d+\//);
    await page.waitForSelector('body[data-editor-ready="1"]', { timeout: 20_000 });
    await shot(page, 'editor-1366.png');
    await ctx.close();
  });
});