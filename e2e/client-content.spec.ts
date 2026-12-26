import { expect, request as pwRequest, test } from '@playwright/test';

const WA = '37360395361';
const GREETING = {
  ro: 'Bună ziua! Aș dori o consultație juridică.',
  ru: 'Здравствуйте! Я хотел(а) бы получить юридическую консультацию.',
  en: 'Hello! I would like a legal consultation.',
};

const AREA_IDS = [
  'civil',
  'familie',
  'munca',
  'afaceri',
  'imobiliare',
  'date-personale',
  'proprietate-intelectuala',
  'contraventional',
];

test('practice areas anchors and count', async ({ page }) => {
  await page.goto('/domenii/');
  for (const id of AREA_IDS) {
    await expect(page.locator(`#${id}`)).toBeVisible();
  }
  await expect(page.locator('.area')).toHaveCount(8);
  await page.goto('/en/domenii/');
  await expect(page.locator('.area')).toHaveCount(8);
});

test('blog filter chips match eight categories', async ({ page }) => {
  await page.goto('/blog/');
  const chips = page.locator('#blog-tools [data-cat]');
  await expect(chips).toHaveCount(9);
});

test('WhatsApp on public pages, not in admin', async ({ page }) => {
  await page.goto('/contact/');
  const fab = page.locator('.wa-fab');
  await expect(fab).toBeVisible();
  const href = await fab.getAttribute('href');
  expect(href).toContain(WA);
  expect(href).toContain(encodeURIComponent(GREETING.ro));

  await page.goto('/en/contact/');
  const hrefEn = await page.locator('.wa-fab').getAttribute('href');
  expect(hrefEn).toContain(encodeURIComponent(GREETING.en));

  await page.goto('/admin/login/');
  await expect(page.locator('.wa-fab')).toHaveCount(0);
});

test('no public placeholder contact strings', async () => {
  const anon = await pwRequest.newContext();
  const paths = ['/', '/despre/', '/domenii/', '/contact/', '/en/', '/en/contact/'];
  const banned = [
    /id="succesiuni"/i,
    />Succesiuni</i,
    /XX XXX/i,
    /de completat/i,
    /botnaru\.md/i,
    /24 de ore/i,
    /contact@/i,
    /în limba rusă/i,
    /на русском/i,
    /\bRussian\b.*consult/i,
  ];
  for (const p of paths) {
    const html = await (await anon.get(p)).text();
    for (const re of banned) {
      expect(html, `${p} matched ${re}`).not.toMatch(re);
    }
    expect(html, p).not.toMatch(/în limba rusă/i);
  }
  await anon.dispose();
});

test('phone tel link and hidden site email', async ({ page }) => {
  await page.goto('/contact/');
  const tel = page.locator('.contact-details a[href="tel:+37360395361"]');
  await expect(tel.first()).toBeVisible();
  await expect(page.locator('.contact-details a[href^="mailto:"]')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Trimiteți o solicitare' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Date de contact' })).toBeVisible();
});

test('home JSON-LD is valid JSON with legalName', async ({ page }) => {
  await page.goto('/');
  const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
  expect(raw).toBeTruthy();
  const data = JSON.parse(raw!);
  expect(data['@type']).toBe('LegalService');
  expect(data.legalName).toContain('Cabinetul Avocatului');
  expect(data.telephone).toBe('+37360395361');
  expect(data.email).toBeUndefined();
  expect(data.knowsLanguage).toEqual(['ro', 'en']);
});