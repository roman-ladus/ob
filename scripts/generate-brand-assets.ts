/**
 * Generate favicon.ico, PWA icons, and og-image.png from public/favicon.svg.
 * Run: npx tsx scripts/generate-brand-assets.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import toIco from 'to-ico';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const faviconSvg = path.join(publicDir, 'favicon.svg');
const fontsDir = path.join(root, 'scripts', 'fonts');
const jostFont = path.join(fontsDir, 'Jost-Medium.ttf');

const INK = '#1D4384';
const TEXT = '#1E2431';
const SOFT = '#5B6475';

function resolveJostFont(): string | null {
  if (fs.existsSync(jostFont)) return jostFont;
  const fromPkg = path.join(
    root,
    'node_modules',
    '@fontsource',
    'jost',
    'files',
    'jost-latin-500-normal.woff',
  );
  if (fs.existsSync(fromPkg)) return fromPkg;
  return null;
}

async function squareIcon(size: number, padding: number): Promise<Buffer> {
  const inner = size - padding * 2;
  const mark = await sharp(faviconSvg).resize(inner, inner).png().toBuffer();
  if (padding === 0) return mark;
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .composite([{ input: mark, top: padding, left: padding }])
    .png()
    .toBuffer();
}

async function faviconPng(size: number): Promise<Buffer> {
  return sharp(faviconSvg).resize(size, size).png().toBuffer();
}

async function buildOgImage(): Promise<Buffer> {
  const fontFile = resolveJostFont();
  const fontUri = fontFile ? fontFile.replace(/\\/g, '/') : '';
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style type="text/css"><![CDATA[
      ${
        fontUri
          ? `@font-face { font-family: 'Jost'; src: url('file:///${fontUri}') format('woff'); font-weight: 500; }`
          : ''
      }
      .title { font-family: 'Jost', Arial, sans-serif; font-size: 56px; font-weight: 500; fill: ${TEXT}; }
      .sub { font-family: 'Jost', Arial, sans-serif; font-size: 36px; font-weight: 400; fill: ${SOFT}; }
      .mark { font-family: 'Jost', Arial, sans-serif; font-size: 72px; font-weight: 600; fill: #fff; }
    ]]></style>
  </defs>
  <rect width="1200" height="630" fill="#ffffff"/>
  <rect x="80" y="215" width="200" height="200" fill="${INK}"/>
  <text x="180" y="335" text-anchor="middle" class="mark">OB</text>
  <text x="320" y="295" class="title">Otilia Botnaru</text>
  <text x="320" y="355" class="sub">Avocat în Chișinău</text>
</svg>`;

  try {
    return await sharp(Buffer.from(svg)).png().toBuffer();
  } catch {
    const mark = await sharp(faviconSvg).resize(200, 200).png().toBuffer();
    const titleSvg = Buffer.from(`<svg width="800" height="80" xmlns="http://www.w3.org/2000/svg">
      <text x="0" y="56" font-family="Arial,sans-serif" font-size="56" font-weight="600" fill="${TEXT}">Otilia Botnaru</text>
    </svg>`);
    const subSvg = Buffer.from(`<svg width="800" height="50" xmlns="http://www.w3.org/2000/svg">
      <text x="0" y="36" font-family="Arial,sans-serif" font-size="36" fill="${SOFT}">Avocat în Chișinău</text>
    </svg>`);
    const titlePng = await sharp(titleSvg).png().toBuffer();
    const subPng = await sharp(subSvg).png().toBuffer();
    return sharp({
      create: {
        width: 1200,
        height: 630,
        channels: 4,
        background: { r: 255, g: 255, b: 255, alpha: 1 },
      },
    })
      .composite([
        { input: mark, top: 215, left: 80 },
        { input: titlePng, top: 235, left: 320 },
        { input: subPng, top: 310, left: 320 },
      ])
      .png()
      .toBuffer();
  }
}

async function main() {
  if (!fs.existsSync(faviconSvg)) throw new Error('Missing public/favicon.svg');

  const apple = await squareIcon(180, 24);
  const icon192 = await squareIcon(192, 26);
  const icon512 = await squareIcon(512, 72);

  const png16 = await faviconPng(16);
  const png32 = await faviconPng(32);
  const png48 = await faviconPng(48);
  const ico = await toIco([png16, png32, png48]);

  const og = await buildOgImage();

  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), ico);
  fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), apple);
  fs.writeFileSync(path.join(publicDir, 'icon-192.png'), icon192);
  fs.writeFileSync(path.join(publicDir, 'icon-512.png'), icon512);
  fs.writeFileSync(path.join(publicDir, 'og-image.png'), og);

  const manifest = {
    name: 'Otilia Botnaru',
    short_name: 'OB',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: INK,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
  fs.writeFileSync(
    path.join(publicDir, 'site.webmanifest'),
    `${JSON.stringify(manifest, null, 2)}\n`,
    'utf8',
  );

  console.log(
    'Wrote favicon.ico, apple-touch-icon.png, icon-192/512.png, og-image.png, site.webmanifest',
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
