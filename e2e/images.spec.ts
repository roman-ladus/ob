import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.join(process.cwd(), 'e2e', 'artifacts', 'images-review');

test.beforeAll(() => {
  fs.mkdirSync(OUT, { recursive: true });
});

test('typographic blog card without uploaded cover', async ({ page }) => {
  await page.goto('/blog/');
  const tcover = page.locator('.tcover').first();
  await expect(tcover).toBeVisible();
  await expect(tcover.locator('.tcover-mk')).toHaveText('OB');
  await expect(page.locator('.post-cover-card img').first()).toHaveCount(0);
});

test('article without cover has no figure.artcover', async ({ page }) => {
  await page.goto('/blog/');
  const link = page.locator('a.post').first();
  await link.click();
  await expect(page.locator('figure.artcover')).toHaveCount(0);
});

for (const route of ['/', '/despre/', '/domenii/', '/blog/', '/en/'] as const) {
  test(`screenshot ${route} 1366 and 390`, async ({ page }) => {
    const slug = route.replace(/\//g, '_').replace(/^_$/, 'home') || 'home';
    for (const [w, h, tag] of [
      [1366, 900, '1366'],
      [390, 844, '390'],
    ] as const) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto(route === '/en/' ? '/en/' : route);
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: path.join(OUT, `${slug}-${tag}.png`),
        fullPage: true,
      });
    }
  });
}

test('home hero portrait is visible', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/');
  await expect(page.locator('.portrait img')).toBeVisible();
});