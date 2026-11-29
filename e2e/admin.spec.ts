import { expect, request, test, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { ADMIN_USER, authState } from './auth';

function attachConsoleGuard(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  return errors;
}

async function loginAdmin(page: Page) {
  await page.goto('/admin/login/');
  await page.getByLabel('Utilizator').fill(ADMIN_USER);
  await page.getByLabel('Parolă').fill(authState.password);
  await page.getByRole('button', { name: 'Intră în panou' }).click();
  const err = page.locator('#login-err');
  await Promise.race([
    page.waitForURL(/\/admin\/(articles|change-password)\//, { timeout: 20_000 }),
    err.waitFor({ state: 'visible', timeout: 20_000 }).then(async () => {
      throw new Error(`Login error: ${await err.textContent()}`);
    }),
  ]);
  if (page.url().includes('/admin/change-password')) {
    authState.password = 'CiAdminPass12345';
    await page.locator('#new-password').fill(authState.password);
    await page.locator('#new-password2').fill(authState.password);
    await page.getByRole('button', { name: 'Salvează și continuă' }).click();
    await expect(page).toHaveURL(/\/admin\/articles\//, { timeout: 20_000 });
  }
}

test.describe('admin UI', () => {
  test.describe.configure({ mode: 'serial' });

  test('no console errors on core admin pages', async ({ page }) => {
    const errors = attachConsoleGuard(page);
    await loginAdmin(page);
    for (const p of ['/admin/articles/', '/admin/messages/', '/admin/users/', '/admin/account/']) {
      await page.goto(p);
      await page.waitForLoadState('domcontentloaded');
    }
    await page.goto('/admin/articles/new');
    await page.waitForURL(/\/admin\/articles\/\d+\//);
    try {
      await page.waitForSelector('body[data-editor-ready="1"]', { timeout: 15_000 });
    } catch {
      const info = await page.evaluate(() =>
        JSON.stringify({
          ready: document.body.getAttribute('data-editor-ready'),
          err: document.body.getAttribute('data-editor-error'),
          cfgLen:
            document.getElementById('article-editor-root')?.getAttribute('data-config')?.length ??
            0,
          scripts: Array.from(document.scripts).map((s) => s.src || s.type),
          errors: (window as unknown as { __obTestErrors?: string[] }).__obTestErrors,
        }),
      );
      throw new Error(`Editor not ready: ${info}. Console: ${errors.join('; ')}`);
    }
    const critical = errors.filter((e) => !/favicon|404.*\.(map|ico)/i.test(e));
    expect(critical).toEqual([]);

    const artifacts = path.join(process.cwd(), 'e2e', 'artifacts', 'admin');
    fs.mkdirSync(artifacts, { recursive: true });
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.screenshot({
      path: path.join(artifacts, 'editor-delete-buttons-1366.png'),
      fullPage: false,
    });
  });

  test('article editor full flow', async ({ page }) => {
    const errors = attachConsoleGuard(page);
    const fixtures = path.join(process.cwd(), 'test-fixtures');

    await loginAdmin(page);
    await page.getByRole('link', { name: 'Articol nou' }).click();
    await expect(page).toHaveURL(/\/admin\/articles\/\d+\//);
    try {
      await page.waitForSelector('body[data-editor-ready="1"]', { timeout: 15_000 });
    } catch {
      const info = await page.evaluate(() =>
        JSON.stringify({
          ready: document.body.getAttribute('data-editor-ready'),
          err: document.body.getAttribute('data-editor-error'),
          cfgLen:
            document.getElementById('article-editor-root')?.getAttribute('data-config')?.length ??
            0,
          scripts: Array.from(document.scripts).map((s) => s.src || s.type),
          errors: (window as unknown as { __obTestErrors?: string[] }).__obTestErrors,
        }),
      );
      throw new Error(`Editor not ready: ${info}. Console: ${errors.join('; ')}`);
    }

    await page
      .locator('#file')
      .setInputFiles([
        path.join(fixtures, 'ro.docx'),
        path.join(fixtures, 'ru.docx'),
        path.join(fixtures, 'en.docx'),
      ]);
    await expect(page.locator('#upload-summary')).toBeVisible({ timeout: 60_000 });
    await page.locator('#lang-seg button[data-lang="ro"]').click();
    await expect(page.locator('#title')).toHaveValue(/română|Articol test/i, { timeout: 15_000 });

    await page.getByRole('button', { name: 'Salvează ciorna' }).click();
    await page
      .getByText('Ciorna a fost salvată', { exact: false })
      .waitFor({ timeout: 15_000 })
      .catch(() => {});
    await page.reload();
    await page.waitForSelector('body[data-editor-ready="1"]');
    await page.locator('#lang-seg button[data-lang="ru"]').click();
    await expect(page.locator('#title')).toHaveValue(/русском|Тестовая/i);
    await page.locator('#lang-seg button[data-lang="en"]').click();
    await expect(page.locator('#title')).toHaveValue(/English/i);

    await page.getByRole('button', { name: 'Publică' }).click();
    await page.waitForURL(/\/admin\/articles\/\d+\//, { timeout: 15_000 });

    await page.locator('#lang-seg button[data-lang="ro"]').click();
    const slugRoVal = (await page.locator('#slug').inputValue()).trim();
    expect(slugRoVal.length).toBeGreaterThan(0);

    const publicClient = await request.newContext();
    const resRo = await publicClient.get(`/blog/${slugRoVal}/`);
    expect(resRo.status()).toBe(200);

    await page.locator('#lang-seg button[data-lang="en"]').click();
    const slugEn = (await page.locator('#slug').inputValue()).trim();
    expect((await publicClient.get(`/en/blog/${slugEn}/`)).status()).toBe(200);

    await page.locator('#lang-seg button[data-lang="en"]').click();
    await page.getByRole('button', { name: 'Șterge această versiune' }).click();
    await page.locator('#adm-confirm-ok').click();
    await page.waitForTimeout(600);

    await page.getByRole('button', { name: 'Retrage de pe site' }).click();
    await page.locator('#adm-confirm-ok').click();
    await expect(page.getByText('Ciornă', { exact: true })).toBeVisible({ timeout: 20_000 });
    await expect
      .poll(async () => (await publicClient.get(`/blog/${slugRoVal}/`)).status(), {
        timeout: 15_000,
      })
      .toBe(404);
    await publicClient.dispose();

    await page.getByRole('button', { name: 'Șterge articolul' }).click();
    await page.locator('#adm-confirm-ok').click();
    await expect(page).toHaveURL(/\/admin\/articles\/?$/);

    await page.getByRole('button', { name: 'Deconectare' }).click();
    await expect(page).toHaveURL(/\/admin\/login\//);

    await loginAdmin(page);
    await page.goto('/admin/account/');
    await page.locator('#logout-here').click();
    await expect(page).toHaveURL(/\/admin\/login\//);

    expect(errors).toEqual([]);
  });

  test('article filters without submit button', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/articles/');
    await page.getByLabel('Caută după titlu').fill('testxyz');
    await expect(page).toHaveURL(/\?q=testxyz/, { timeout: 5000 });
    await page.getByLabel('Stare').selectOption('draft');
    await expect(page).toHaveURL(/status=draft/, { timeout: 5000 });
  });

  test('overflow menu closes on Escape and delete asks confirm', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/articles/');
    const more = page.getByRole('button', { name: 'Mai multe acțiuni' }).first();
    if (!(await more.isVisible())) {
      test.skip();
      return;
    }
    await more.click();
    await expect(page.locator('.menu.open')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.menu.open')).toHaveCount(0);
    await more.click();
    await page.locator('.menu.open .danger').click();
    await expect(page.locator('#adm-confirm')).toBeVisible();
    await page.locator('#adm-confirm-cancel').click();
  });

  test('user form username empty; active toggle hits API', async ({ page, request }) => {
    await loginAdmin(page);
    await page.goto('/admin/users/');
    await expect(page.locator('#u-name')).toHaveValue('');
    const row = page
      .locator('.u')
      .filter({ hasNot: page.locator('.you') })
      .first();
    if (!(await row.count())) return;
    const id = await row.getAttribute('data-id');
    const sw = row.locator('.u-active-wrap input');
    const was = await sw.isChecked();
    await sw.click();
    await page.getByText('Salvat', { exact: false }).first().waitFor({ timeout: 10_000 });
    const cookies = await page.context().cookies();
    const cookieHeader = cookies.map((c) => `${c.name}=${c.value}`).join('; ');
    const res = await request.post('/api/admin/users', {
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      data: { action: 'update', id: Number(id), active: !was },
    });
    expect(res.ok()).toBeTruthy();
    await sw.click();
  });
});
