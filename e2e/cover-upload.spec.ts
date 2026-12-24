import { expect, test, type Page } from '@playwright/test';
import path from 'node:path';
import { ADMIN_USER, authState } from './auth';

const FIX = path.join(process.cwd(), 'test-fixtures');
const WIDE = path.join(process.cwd(), 'src', 'assets', 'images', 'stock', 'collaboration-desk.jpg');

async function loginAdmin(page: Page) {
  await page.goto('/admin/login/');
  await page.getByLabel('Utilizator').fill(ADMIN_USER);
  await page.getByLabel('Parolă').fill(authState.password);
  await page.getByRole('button', { name: 'Intră în panou' }).click();
  await page.waitForURL(/\/admin\/(articles|change-password)\//, { timeout: 20_000 });
  if (page.url().includes('/admin/change-password')) {
    authState.password = 'CiAdminPass12345';
    await page.locator('#new-password').fill(authState.password);
    await page.locator('#new-password2').fill(authState.password);
    await page.getByRole('button', { name: 'Salvează și continuă' }).click();
    await expect(page).toHaveURL(/\/admin\/articles\//, { timeout: 20_000 });
  }
}

test('editor: upload cover, alt, focal point, public article', async ({ page, context }) => {
  await loginAdmin(page);
  await page.getByRole('link', { name: 'Articol nou' }).click();
  await page.waitForSelector('body[data-editor-ready="1"]', { timeout: 20_000 });

  await page.locator('#file').setInputFiles(path.join(FIX, 'ro.docx'));
  await expect(page.locator('#upload-summary')).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('#title')).not.toHaveValue('', { timeout: 15_000 });

  await page.locator('#cover-file').setInputFiles(WIDE);
  await expect(page.locator('#cover-preview')).toBeVisible({ timeout: 30_000 });
  await page.locator('#cover-alt').fill('Documente pe birou, pentru test');
  const preview = page.locator('#cover-preview');
  const box = await preview.boundingBox();
  if (box) {
    await preview.click({ position: { x: box.width * 0.7, y: box.height * 0.3 } });
  }

  await page.getByRole('button', { name: 'Salvează ciorna' }).click();
  await page.getByRole('button', { name: 'Publică' }).click();
  await page.waitForTimeout(2000);

  const slug = (await page.locator('#slug').inputValue()).trim();
  const pub = await context.newPage();
  await pub.goto(`/blog/${slug}/`);
  const img = pub.locator('.artcover img');
  await expect(img).toBeVisible();
  await expect(img).toHaveAttribute('alt', 'Documente pe birou, pentru test');
  const pos = await img.getAttribute('style');
  expect(pos).toMatch(/object-position:\s*70%\s+30%/);
  await pub.close();

  await page.getByRole('button', { name: 'Elimină' }).click();
  await page.locator('#adm-confirm-ok').click();
  await expect(page.locator('#cover-empty')).toBeVisible();

  await page.getByRole('button', { name: 'Șterge articolul' }).click();
  await page.locator('#adm-confirm-ok').click();
  await expect(page).toHaveURL(/\/admin\/articles\/?$/);
});