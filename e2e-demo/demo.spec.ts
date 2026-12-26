import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1] || 'ob';
const basePath = (process.env.BASE_PATH || `/${repoName}/`).replace(/\/?$/, '/');
const outDir = path.join(process.cwd(), 'dist-demo');

function htmlPages(dir: string, prefix = ''): string[] {
  const pages: string[] = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = path.posix.join(prefix, ent.name);
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) pages.push(...htmlPages(full, rel));
    else if (ent.name === 'index.html') {
      const route = prefix ? `${basePath}${prefix}/` : basePath;
      pages.push(route);
    } else if (ent.name === '404.html') {
      pages.push(`${basePath}404.html`);
    }
  }
  return pages;
}

const routes = htmlPages(outDir).filter((r) => r !== `${basePath}404.html`);

test('every demo page returns 200, images load, links stay in base, no admin', async ({
  page,
  request,
}) => {
  expect(routes.length).toBeGreaterThan(10);

  for (const route of routes) {
    const res = await request.get(route);
    expect(res.status(), route).toBe(200);
  }

  for (const route of routes) {
    await page.goto(route);
    await page.waitForLoadState('networkidle');
    await page.evaluate(async () => {
      const steps = Math.max(1, Math.ceil(document.body.scrollHeight / window.innerHeight));
      for (let i = 0; i < steps; i++) {
        window.scrollTo(0, i * window.innerHeight);
        await new Promise((r) => setTimeout(r, 40));
      }
      await Promise.all(
        [...document.images].map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                img.addEventListener('load', () => resolve(), { once: true });
                img.addEventListener('error', () => resolve(), { once: true });
              }),
        ),
      );
    });

    const imgs = page.locator('img');
    const count = await imgs.count();
    for (let i = 0; i < count; i++) {
      const natural = await imgs.nth(i).evaluate((el: HTMLImageElement) => ({
        w: el.naturalWidth,
        src: el.currentSrc || el.src,
      }));
      expect(natural.w, `${route} broken image ${natural.src}`).toBeGreaterThan(0);
    }

    const hrefs = await page.$$eval('a[href], img[src], source[srcset], link[href]', (els) =>
      els.flatMap((el) => {
        const href = el.getAttribute('href');
        const src = el.getAttribute('src');
        const srcset = el.getAttribute('srcset');
        return [href, src, srcset].filter(Boolean) as string[];
      }),
    );

    for (const raw of hrefs) {
      for (const part of raw.split(',').map((s) => s.trim().split(/\s+/)[0]!)) {
        if (
          !part ||
          part.startsWith('http') ||
          part.startsWith('mailto:') ||
          part.startsWith('tel:') ||
          part.startsWith('#') ||
          part.startsWith('data:')
        ) {
          continue;
        }
        expect(part.includes('/admin'), `${route} admin link ${part}`).toBe(false);
        if (part.startsWith('/')) {
          expect(
            part === basePath.slice(0, -1) || part.startsWith(basePath),
            `${route} link outside base path: ${part}`,
          ).toBe(true);
        }
      }
    }
  }
});

test('demo output has no admin routes', async ({ request }) => {
  const admin = await request.get(`${basePath}admin/`);
  expect(admin.status()).toBe(404);
  const api = await request.get(`${basePath}api/contact`);
  expect([404, 405]).toContain(api.status());
});
