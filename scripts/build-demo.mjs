import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1] || 'ob';
const basePath = process.env.BASE_PATH || `/${repoName}/`;
const outDir = path.join(root, 'dist-demo');
const demoUploads = path.join(root, 'demo', 'uploads');
const contentJson = path.join(root, 'demo', 'content.json');

if (!fs.existsSync(contentJson)) {
  console.error('demo/content.json is missing. Run npm run export:demo and commit the result.');
  process.exit(1);
}

const env = {
  ...process.env,
  DEMO_STATIC: '1',
  BASE_PATH: basePath.endsWith('/') ? basePath : `${basePath}/`,
  SITE_URL: process.env.SITE_URL || 'https://roman-ladus.github.io',
};

const demoSrc = path.join(root, '.demo-src');
fs.rmSync(demoSrc, { recursive: true, force: true });
fs.cpSync(path.join(root, 'src'), demoSrc, { recursive: true });
for (const rel of ['pages/admin', 'pages/api', 'pages/uploads', 'pages/healthz.ts']) {
  fs.rmSync(path.join(demoSrc, rel), { recursive: true, force: true });
}

const build = spawnSync('npx', ['astro', 'build'], {
  cwd: root,
  env,
  stdio: 'inherit',
  shell: true,
});
if (build.status !== 0) process.exit(build.status ?? 1);

if (fs.existsSync(demoUploads)) {
  fs.cpSync(demoUploads, path.join(outDir, 'uploads'), { recursive: true });
}
fs.writeFileSync(path.join(outDir, '.nojekyll'), '');

const base = env.BASE_PATH;
const offenders = [];
function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full);
    else if (/\.(html|css|js|xml|txt)$/i.test(ent.name)) {
      const text = fs.readFileSync(full, 'utf8');
      const rel = path.relative(outDir, full);
      if (rel.replace(/\\/g, '/').startsWith('admin/') || rel.replace(/\\/g, '/').startsWith('api/')) {
        offenders.push(`${rel}: admin/api output must not exist`);
      }
      const rootRel = [...text.matchAll(/\b(?:href|src|srcset)=["'](\/[^"']*)["']/gi)];
      for (const m of rootRel) {
        const value = m[1];
        if (value.startsWith('//')) continue;
        if (!value.startsWith(base) && value !== base.slice(0, -1)) {
          offenders.push(`${rel}: root-relative URL ${value}`);
        }
      }
      if (/\/_image\b/.test(text) && !text.includes(`${base}_image`)) {
        // static builds should emit files, not the SSR /_image endpoint
        if (text.includes('"/_image') || text.includes("'/_image") || text.includes(' /_image')) {
          offenders.push(`${rel}: leftover /_image URL`);
        }
      }
    }
  }
}
walk(outDir);

if (fs.existsSync(path.join(outDir, 'admin')) || fs.existsSync(path.join(outDir, 'api'))) {
  offenders.push('dist-demo contains admin/ or api/');
}

if (offenders.length) {
  console.error('Demo build checks failed:');
  for (const line of offenders) console.error(` - ${line}`);
  process.exit(1);
}

console.log(`Demo build ready in dist-demo (base ${base})`);
