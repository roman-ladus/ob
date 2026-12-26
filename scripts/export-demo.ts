import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

const root = process.cwd();
const dataDir = process.env.OB_DATA_DIR
  ? path.resolve(process.env.OB_DATA_DIR)
  : path.join(root, 'data');
const dbPath = path.join(dataDir, 'site.db');
const uploadsDir = path.join(dataDir, 'uploads');
const demoDir = path.join(root, 'demo');
const demoUploads = path.join(demoDir, 'uploads');

type PostRow = {
  id: number;
  category: string;
  status: string;
  published_at: number | null;
  cover_hash: string | null;
  focal_x: number;
  focal_y: number;
};

type TranslationRow = {
  post_id: number;
  lang: 'ro' | 'ru' | 'en';
  title: string;
  slug: string;
  excerpt: string;
  html: string;
  word_count: number;
  cover_alt: string | null;
};

function copyFile(src: string, dest: string) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function htmlUploadPaths(html: string): string[] {
  return [...html.matchAll(/\bsrc=["'](\/uploads\/[^"']+)["']/gi)].map((m) => m[1]!);
}

function main() {
  if (!fs.existsSync(dbPath)) {
    console.error(`No database at ${dbPath}`);
    process.exit(1);
  }
  console.log(`Exporting published posts from ${dbPath}`);

  const db = new Database(dbPath, { readonly: true, fileMustExist: true });
  const posts = db
    .prepare(
      `SELECT id, category, status, published_at, cover_hash, focal_x, focal_y
       FROM posts WHERE status = 'published' ORDER BY published_at DESC`,
    )
    .all() as PostRow[];
  const translations = db
    .prepare(
      `SELECT post_id, lang, title, slug, excerpt, html, word_count, cover_alt
       FROM translations`,
    )
    .all() as TranslationRow[];
  db.close();

  fs.rmSync(demoUploads, { recursive: true, force: true });
  fs.mkdirSync(demoUploads, { recursive: true });

  const exported = [];
  for (const post of posts) {
    const trs = translations.filter((t) => t.post_id === post.id);
    if (!trs.length) continue;

    if (post.cover_hash) {
      for (const name of [
        `cover-${post.cover_hash}-640.webp`,
        `cover-${post.cover_hash}-1280.webp`,
        `cover-${post.cover_hash}-1920.webp`,
        `cover-${post.cover_hash}-og.jpg`,
      ]) {
        const src = path.join(uploadsDir, String(post.id), name);
        if (fs.existsSync(src)) {
          copyFile(src, path.join(demoUploads, String(post.id), name));
        }
      }
    }

    for (const tr of trs) {
      for (const srcPath of htmlUploadPaths(tr.html)) {
        const rel = srcPath.slice('/uploads/'.length);
        const src = path.join(uploadsDir, rel);
        if (fs.existsSync(src)) {
          copyFile(src, path.join(demoUploads, rel));
        }
      }
    }

    exported.push({
      id: post.id,
      category: post.category,
      status: 'published' as const,
      publishedAt: post.published_at ? new Date(post.published_at).toISOString() : null,
      coverHash: post.cover_hash,
      focalX: post.focal_x,
      focalY: post.focal_y,
      translations: trs.map((tr) => ({
        lang: tr.lang,
        title: tr.title,
        slug: tr.slug,
        excerpt: tr.excerpt,
        html: tr.html,
        wordCount: tr.word_count,
        coverAlt: tr.cover_alt,
      })),
    });
  }

  fs.mkdirSync(demoDir, { recursive: true });
  const out = path.join(demoDir, 'content.json');
  fs.writeFileSync(out, `${JSON.stringify({ posts: exported }, null, 2)}\n`);
  console.log(`Exported ${exported.length} published post(s) to ${out}`);
}

main();
