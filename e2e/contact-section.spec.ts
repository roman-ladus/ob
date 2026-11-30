import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.join(process.cwd(), 'e2e', 'artifacts', 'content-review');

test.beforeAll(() => {
  fs.mkdirSync(OUT, { recursive: true });
});

for (const route of ['/contact/', '/en/contact/'] as const) {
  const slug = route.startsWith('/en') ? 'en_contact' : 'contact';

  test.describe(`${route} layout`, () => {
    test('1366px screenshot', async ({ page }) => {
      await page.setViewportSize({ width: 1366, height: 900 });
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('.contact-form-card')).toBeVisible();
      await expect(page.locator('.contact-details')).toBeVisible();

      const formBox = await page.locator('.contact-form-card').boundingBox();
      const detailsBox = await page.locator('.contact-details').boundingBox();
      expect(formBox).toBeTruthy();
      expect(detailsBox).toBeTruthy();
      expect(Math.abs(formBox!.height - detailsBox!.height)).toBeLessThanOrEqual(1);

      const waBg = await page.locator('.contact-cta-wa').evaluate((el) =>
        window.getComputedStyle(el).backgroundColor,
      );
      expect(waBg).toBe('rgb(31, 168, 85)');

      await page.screenshot({
        path: path.join(OUT, `${slug}-section-1366.png`),
        fullPage: true,
      });
    });

    test('390px screenshot', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: path.join(OUT, `${slug}-section-390.png`),
        fullPage: true,
      });
    });

    test('invalid e-mail error state 1366px', async ({ page }) => {
      await page.setViewportSize({ width: 1366, height: 900 });
      await page.goto(route);
      await page.locator('#c-email').fill('bad@');
      await page.locator('#c-name').fill('Test User');
      await page.locator('#c-msg').fill('Mesaj de test pentru validare.');
      await page.locator('#c-ok').check();
      await page.locator('.contact-submit').click();
      await expect(page.locator('#c-email')).toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator('[data-for="c-email"]')).not.toBeEmpty();
      await page.screenshot({
        path: path.join(OUT, `${slug}-section-error-1366.png`),
        fullPage: false,
        clip: { x: 0, y: 0, width: 1366, height: 900 },
      });
    });
  });
}

test('contact details tel and WhatsApp CTAs', async ({ page }) => {
  await page.goto('/contact/');
  await expect(page.locator('.contact-cta-call')).toHaveAttribute('href', 'tel:+37360395361');
  await expect(page.locator('.contact-cta-wa')).toHaveAttribute('href', /wa\.me\/37360395361/);
  await expect(page.locator('.contact-details .contact-more')).toBeVisible();
});