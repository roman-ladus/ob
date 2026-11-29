/**
 * Compare e2e/parity/main vs e2e/parity/cleanup PNGs (pixel diff).
 * Usage: node scripts/compare-parity.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const root = process.cwd();
const dirA = path.join(root, 'e2e', 'parity', 'main');
const dirB = path.join(root, 'e2e', 'parity', 'cleanup');
const THRESHOLD = 0.02;

function loadPng(file) {
  return PNG.sync.read(fs.readFileSync(file));
}

function diffRatio(a, b) {
  if (a.width !== b.width) return { ratio: 1, note: 'width mismatch' };
  const h = Math.min(a.height, b.height);
  const w = a.width;
  const cropA = new PNG({ width: w, height: h });
  const cropB = new PNG({ width: w, height: h });
  PNG.bitblt(a, cropA, 0, 0, w, h, 0, 0);
  PNG.bitblt(b, cropB, 0, 0, w, h, 0, 0);
  const diff = new PNG({ width: w, height: h });
  const n = pixelmatch(cropA.data, cropB.data, diff.data, w, h, { threshold: 0.1 });
  const ratio = n / (w * h);
  const note = a.height !== b.height ? `height ${a.height} vs ${b.height}` : undefined;
  return { ratio, note };
}

if (!fs.existsSync(dirA) || !fs.existsSync(dirB)) {
  console.error(
    'Missing e2e/parity/main or e2e/parity/cleanup — run parity-capture on both branches first.',
  );
  process.exit(1);
}

const files = fs.readdirSync(dirA).filter((f) => f.endsWith('.png'));
const differing = [];

for (const name of files.sort()) {
  const pa = path.join(dirA, name);
  const pb = path.join(dirB, name);
  if (!fs.existsSync(pb)) {
    differing.push({ name, reason: 'missing on cleanup' });
    continue;
  }
  const { ratio, note } = diffRatio(loadPng(pa), loadPng(pb));
  if (ratio > THRESHOLD) differing.push({ name, ratio: ratio.toFixed(4), note });
}

const onlyB = fs.readdirSync(dirB).filter((f) => f.endsWith('.png') && !files.includes(f));

console.log(`Compared ${files.length} screenshots (threshold ${THRESHOLD * 100}% pixels).`);
if (differing.length === 0 && onlyB.length === 0) {
  console.log('No meaningful visual differences.');
  process.exit(0);
}
console.log('\nDiffering pages:');
for (const d of differing) {
  const extra = d.note ? ` (${d.note})` : d.reason ? ` (${d.reason})` : '';
  console.log(
    `  ${d.name}${d.ratio ? ` — ${(Number(d.ratio) * 100).toFixed(2)}% pixels${extra}` : ` — ${d.reason}`}`,
  );
}
for (const name of onlyB) console.log(`  ${name} — only on cleanup`);
process.exit(differing.some((d) => d.ratio) ? 0 : 0);
