import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { ADMIN_USER, authState } from './auth';

const OUT = path.join(process.cwd(), 'e2e', 'artifacts', 'images-review');
const COVER = path.join(process.cwd(), 'src', 'assets', 'images', 'stock', 'collaboration-desk.jpg');

const COVER_SLUG_RO = 'pensia-de-intretinere';
const COVER_SLUG_EN = 'child-maintenance-with-cover';
const PLAIN_SLUG_RO = 'termenul-de-sase-luni';
const EN_DOCX = path.join(process.cwd(), 'test-fixtures', 'en.docx');
const PLAIN_SLUG_EN = 'english-article-without-cover';

test.beforeAll(() => {
  fs.mkdirSync(OUT, { recursive: true });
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
  if (page.url().includes('/admin/change-password')) {
    authState.password = 'CiAdminPass12345';
    await page.locator('#new-password').fill(authState.password);
    await page.locator('#new-password2').fill(authState.password);
    await page.getByRole('button', { name: 'Salvează și continuă' }).click();
    await expect(page).toHaveURL(/\/admin\/articles\//, { timeout: 20_000 });
  }
}

async function ensureCoverAndEnglishArticles(page: Page) {
  await loginAdmin(page);
  await page.goto('/admin/articles/');
  await page.getByRole('link', { name: 'Pensia de întreținere pentru copii: cum se calculează' }).click();
  await page.waitForSelector('body[data-editor-ready="1"]', { timeout: 20_000 });
  const preview = page.locator('#cover-preview');
  if (!(await preview.isVisible().catch(() => false))) {
    await page.locator('#cover-file').setInputFiles(COVER);
    await expect(preview).toBeVisible({ timeout: 30_000 });
  }
  await page.locator('#cover-alt').fill('Documente pe birou');
  await page.locator('#file').setInputFiles(EN_DOCX);
  await expect(page.locator('#upload-summary')).toBeVisible({ timeout: 60_000 });
  await page.locator('#lang-seg button[data-lang="en"]').click();
  await page.getByText('Opțiuni avansate').click();
  await page.locator('#slug').fill(COVER_SLUG_EN);
  await page.locator('#cover-alt').fill('Documents on a desk');
  await page.getByRole('button', { name: 'Salvează ciorna' }).click();
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Publică' }).click();
  await page.waitForTimeout(800);

  await page.goto('/admin/articles/new/');
  await page.waitForSelector('body[data-editor-ready="1"]', { timeout: 20_000 });
  await page.locator('#file').setInputFiles(EN_DOCX);
  await expect(page.locator('#upload-summary')).toBeVisible({ timeout: 60_000 });
  await page.locator('#lang-seg button[data-lang="en"]').click();
  await page.getByText('Opțiuni avansate').click();
  await page.locator('#slug').fill(PLAIN_SLUG_EN);
  await page.getByRole('button', { name: 'Publică' }).click();
  await page.waitForTimeout(1500);
}

async function loadAllImages(page: Page) {
  await page.evaluate(async () => {
    const wait = (img: HTMLImageElement) =>
      img.complete && img.naturalWidth > 0
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            img.addEventListener('load', () => resolve(), { once: true });
            img.addEventListener('error', () => resolve(), { once: true });
          });
    const steps = Math.max(1, Math.ceil(document.body.scrollHeight / window.innerHeight));
    for (let i = 0; i < steps; i++) {
      window.scrollTo(0, i * window.innerHeight);
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, 0);
    await Promise.all([...document.images].map((img) => wait(img)));
    await document.fonts.ready;
  });
}

async function assertImagesRender(page: Page, route: string) {
  const imageResponses: { url: string; status: number; type: string }[] = [];
  page.on('response', (res) => {
    const type = res.headers()['content-type'] ?? '';
    const url = res.url();
    if (res.request().resourceType() === 'image' || type.startsWith('image/') || url.includes('/_image') || url.includes('/uploads/')) {
      imageResponses.push({ url, status: res.status(), type });
    }
  });

  await page.goto(route);
  await page.waitForLoadState('networkidle');
  await loadAllImages(page);

  const imgs = page.locator('img');
  const count = await imgs.count();
  expect(count, `${route} should render at least one image`).toBeGreaterThan(0);

  for (let i = 0; i < count; i++) {
    const img = imgs.nth(i);
    await expect(img).toBeVisible();
    const natural = await img.evaluate((el: HTMLImageElement) => ({
      w: el.naturalWidth,
      src: el.currentSrc || el.src,
      complete: el.complete,
    }));
    expect(natural.complete, `${route} img not complete: ${natural.src}`).toBe(true);
    expect(natural.w, `${route} broken image: ${natural.src}`).toBeGreaterThan(0);
  }

  const bad = imageResponses.filter(
    (r) => r.status !== 200 || !r.type.toLowerCase().startsWith('image/'),
  );
  expect(bad, `${route} image responses: ${JSON.stringify(bad)}`).toEqual([]);
}

test.describe.configure({ mode: 'serial' });

test('prepare article cover for image checks', async ({ page }) => {
  await ensureCoverAndEnglishArticles(page);
});

test('typographic blog card without uploaded cover', async ({ page }) => {
  await page.goto('/blog/');
  const tcover = page.locator('.tcover').first();
  await expect(tcover).toBeVisible();
  await expect(tcover.locator('.mk')).toHaveText('OB');
  await expect(tcover.locator('.big')).not.toHaveText('');
});

test('article without cover has no figure.artcover', async ({ page }) => {
  await page.goto(`/blog/${PLAIN_SLUG_RO}/`);
  await expect(page.locator('figure.artcover')).toHaveCount(0);
});

test('CTA panel shows the chosen Chișinău photo', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cta-media')).toBeVisible();
  const photo = page.locator('.cta-photo img');
  await photo.scrollIntoViewIfNeeded();
  await expect(photo).toBeVisible();
  await expect
    .poll(async () => photo.evaluate((el: HTMLImageElement) => el.naturalWidth))
    .toBeGreaterThan(0);
});

test('article back link and category label sit on different lines', async ({ page }) => {
  for (const [w, h] of [
    [1366, 900],
    [390, 844],
  ] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(`/blog/${PLAIN_SLUG_RO}/`);
    const back = page.locator('article .back');
    const cat = page.locator('article .art-cat');
    await expect(back).toBeVisible();
    await expect(cat).toBeVisible();
    await expect(back).toContainText('Înapoi la blog');
    const backBox = await back.boundingBox();
    const catBox = await cat.boundingBox();
    expect(backBox, 'back link box').toBeTruthy();
    expect(catBox, 'category box').toBeTruthy();
    expect(catBox!.y).toBeGreaterThan(backBox!.y + backBox!.height - 1);
    await expect(cat).toHaveAttribute('href', /\/blog\/\?category=/);
  }
});

test('category label opens the blog filtered', async ({ page }) => {
  await page.goto(`/blog/${PLAIN_SLUG_RO}/`);
  await page.locator('article .art-cat').click();
  await expect(page).toHaveURL(/\/blog\/\?category=/);
  await expect(page.locator('#blog-tools .chip.on')).not.toHaveAttribute('data-cat', 'all');
});

const imageRoutes = [
  '/',
  '/despre/',
  '/domenii/',
  '/blog/',
  `/blog/${COVER_SLUG_RO}/`,
  '/en/',
  '/en/despre/',
  '/en/domenii/',
  '/en/blog/',
  `/en/blog/${COVER_SLUG_EN}/`,
] as const;

for (const route of imageRoutes) {
  test(`images render on ${route}`, async ({ page }) => {
    await assertImagesRender(page, route);
  });
}

const shotRoutes = [
  { route: '/', name: 'home' },
  { route: '/despre/', name: 'despre' },
  { route: '/domenii/', name: 'domenii' },
  { route: '/blog/', name: 'blog' },
  { route: `/blog/${COVER_SLUG_RO}/`, name: 'article-cover' },
  { route: `/blog/${PLAIN_SLUG_RO}/`, name: 'article-plain' },
  { route: '/en/', name: 'en-home' },
  { route: '/en/despre/', name: 'en-despre' },
  { route: '/en/domenii/', name: 'en-domenii' },
  { route: '/en/blog/', name: 'en-blog' },
  { route: `/en/blog/${COVER_SLUG_EN}/`, name: 'en-article-cover' },
  { route: `/en/blog/${PLAIN_SLUG_EN}/`, name: 'en-article-plain' },
] as const;

for (const { route, name } of shotRoutes) {
  test(`screenshot ${name} 1366 and 390`, async ({ page }) => {
    for (const [w, h, tag] of [
      [1366, 900, '1366'],
      [390, 844, '390'],
    ] as const) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      await loadAllImages(page);
      await page.screenshot({
        path: path.join(OUT, `${name}-${tag}.png`),
        fullPage: true,
      });
    }
  });
}

test('home hero portrait is visible', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/');
  const img = page.locator('.portrait img');
  await expect(img).toBeVisible();
  const w = await img.evaluate((el: HTMLImageElement) => el.naturalWidth);
  expect(w).toBeGreaterThan(0);
});
