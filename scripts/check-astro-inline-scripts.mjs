#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.astro')) out.push(p);
  }
  return out;
}

const blockRe = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
let failed = false;

for (const file of walk(src)) {
  const text = fs.readFileSync(file, 'utf8');
  let m;
  while ((m = blockRe.exec(text))) {
    const attrs = m[1];
    const body = m[2];
    if (!/define:vars|is:inline/.test(attrs)) continue;
    if (body.includes('import.meta')) {
      console.error(`${path.relative(root, file)}: import.meta in inline/define:vars script`);
      failed = true;
    }
  }
}

if (failed) process.exit(1);
console.log('OK: no import.meta in define:vars / is:inline scripts');
