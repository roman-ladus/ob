import { expect, request as pwRequest, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const ARTIFACTS = path.join(process.cwd(), 'e2e', 'artifacts');

test.beforeAll(() => {
  fs.mkdirSync(ARTIFACTS, { recursive: true });
});

const langGroup = (page: import('@playwright/test').Page) => page.locator('header .lang');

async function clickLang(page: import('@playwright/test').Page, code: 'RO' | 'RU' | 'EN') {
  await langGroup(page).getByRole('link', { name: code, exact: true }).click();
  await page.waitForLoadState('domcontentloaded');
}

test('header language switcher on home, about and article', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ro');
  await clickLang(page, 'RU');
  await expect(page).toHaveURL(/\/ru\/?$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await clickLang(page, 'EN');
  await expect(page).toHaveURL(/\/en\/?$/);
  await clickLang(page, 'RO');
  await expect(page).toHaveURL(/\/(?:|index\.html)?$/);
  expect(page.url()).not.toMatch(/\/ru\/ru|\/en\/en/);

  await page.goto('/despre/');
  await clickLang(page, 'RU');
  await expect(page).toHaveURL(/\/ru\/despre\/?$/);
  await clickLang(page, 'EN');
  await expect(page).toHaveURL(/\/en\/despre\/?$/);
  await clickLang(page, 'RO');
  await expect(page).toHaveURL(/\/despre\/?$/);

  await page.goto('/blog/');
  const articleLink = page
    .locator('a[href*="/blog/"]')
    .filter({ hasNotText: /^(Blog|Articole)/i })
    .first();
  if ((await articleLink.count()) > 0) {
    const href = await articleLink.getAttribute('href');
    await articleLink.click();
    await page.waitForLoadState('domcontentloaded');
    await clickLang(page, 'RU');
    const afterRu = page.url();
    expect(afterRu).not.toMatch(/\/ru\/ru/);
    await clickLang(page, 'EN');
    expect(page.url()).not.toMatch(/\/en\/en/);
    await clickLang(page, 'RO');
    expect(page.url()).toMatch(/\/blog\//);
    void href;
  }
});

const PUBLIC_PATHS = [
  '/',
  '/despre/',
  '/domenii/',
  '/blog/',
  '/contact/',
  '/ru/',
  '/ru/despre/',
  '/ru/domenii/',
  '/ru/blog/',
  '/ru/contact/',
  '/en/',
  '/en/despre/',
  '/en/domenii/',
  '/en/blog/',
  '/en/contact/',
  '/does-not-exist/',
  '/ru/does-not-exist/',
  '/en/does-not-exist/',
];

test('public HTML never exposes /admin links', async ({ page }) => {
  await page.goto('/blog/');
  const article = page.locator('main a[href*="/blog/"]').first();
  const paths = [...PUBLIC_PATHS];
  if ((await article.count()) > 0) {
    const href = await article.getAttribute('href');
    if (href) paths.push(href.startsWith('/') ? href : `/${href}`);
  }
  const anon = await pwRequest.newContext();
  for (const p of paths) {
    const res = await anon.get(p);
    const html = await res.text();
    expect(html, p).not.toMatch(/href=["'][^"']*\/admin\//);
    expect(html, p).not.toMatch(/\/admin\/[^"'\s<]*/);
  }
  await anon.dispose();
});

test('tab title is always Otilia Botnaru on public pages', async ({ page }) => {
  for (const p of ['/', '/ru/', '/en/despre/', '/ru/blog/']) {
    await page.goto(p);
    await expect(page).toHaveTitle('Otilia Botnaru');
  }
});

test('localized 404 pages', async ({ page }) => {
  const anon = await pwRequest.newContext();
  expect((await anon.get('/ru/does-not-exist/')).status()).toBe(404);
  expect((await anon.get('/en/does-not-exist/')).status()).toBe(404);

  await page.goto('/ru/does-not-exist/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Страница не найдена');
  await expect(page.getByRole('link', { name: 'На главную' })).toHaveAttribute('href', /\/ru\/?$/);

  await page.goto('/en/does-not-exist/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Page not found');

  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/ru/does-not-exist/');
  await page.screenshot({ path: path.join(ARTIFACTS, '404-desktop-ru.png'), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: path.join(ARTIFACTS, '404-mobile-ru.png'), fullPage: true });
  await anon.dispose();
});
