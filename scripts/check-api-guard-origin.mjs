import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const apiDir = path.join(root, 'src', 'pages', 'api');

const MUTATING = ['POST', 'PUT', 'PATCH', 'DELETE'];

function walk(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(full));
    else if (ent.name.endsWith('.ts')) out.push(full);
  }
  return out;
}

let failed = false;
for (const file of walk(apiDir)) {
  const src = fs.readFileSync(file, 'utf8');
  const mutates = MUTATING.some((m) => new RegExp(`export const ${m}\\b`).test(src));
  if (!mutates) continue;
  if (!/\bguardOrigin\s*\(/.test(src)) {
    console.error(`Missing guardOrigin: ${path.relative(root, file)}`);
    failed = true;
  }
}

if (failed) {
  console.error('\nEvery mutating API route must call guardOrigin().');
  process.exit(1);
}

console.log('OK: all mutating API routes call guardOrigin');
