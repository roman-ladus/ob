import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.join(process.cwd(), 'e2e', 'artifacts', 'content-review');

test.beforeAll(() => {
  fs.mkdirSync(OUT, { recursive: true });
});

const routes = ['/', '/despre/', '/domenii/', '/contact/', '/en/', '/en/despre/', '/en/domenii/', '/en/contact/'];

for (const width of [1366, 390] as const) {
  test.describe(`content review ${width}px`, () => {
    test.use({
      viewport: width === 390 ? { width: 390, height: 844 } : { width: 1366, height: 900 },
      hasTouch: width === 390,
    });

    for (const route of routes) {
      test(route, async ({ page }) => {
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        await page.evaluate(() => document.fonts.ready);
        const slug = route.replace(/\//g, '_').replace(/^_/, '') || 'home';
        await page.screenshot({
          path: path.join(OUT, `${slug}-${width}.png`),
          fullPage: true,
        });
      });
    }
  });
}