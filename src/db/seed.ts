import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import { eq } from 'drizzle-orm';
import { getDb } from './client';
import { posts, translations } from './schema';
import { categoryIdFromLegacy } from '../data/categories-db';
import { sanitizeArticleHtml } from '../lib/sanitize';
import { slugifyTitle } from '../lib/slug';
import { wordCountFromHtml } from '../lib/word-count';

const LEGACY_DIR = path.join(
  process.cwd(),
  fs.existsSync(path.join(process.cwd(), 'scripts', 'seed-data', 'blog'))
    ? 'scripts/seed-data/blog'
    : 'src/content/blog',
);

function parseFrontmatter(raw: string) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return { meta: {} as Record<string, string>, body: raw };
  const meta: Record<string, string> = {};
  for (const line of m[1].split('\n')) {
    const idx = line.indexOf(':');
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
    meta[key] = val;
  }
  return { meta, body: m[2] };
}

/** Seeds published posts only. Never reads or writes users or sessions. */
export async function seedFromMarkdownIfEmpty() {
  const db = getDb();
  const existing = await db.select({ id: posts.id }).from(posts).limit(1);
  if (existing.length) return;

  if (!fs.existsSync(LEGACY_DIR)) return;

  const files = fs.readdirSync(LEGACY_DIR).filter((f) => f.endsWith('.md'));
  for (const file of files) {
    const raw = fs.readFileSync(path.join(LEGACY_DIR, file), 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    const slug = file.replace(/\.md$/, '');
    const title = meta.title ?? slug;
    const category = categoryIdFromLegacy(meta.category ?? 'Familie');
    const date = new Date(`${meta.date ?? '2026-01-01'}T12:00:00`);
    const excerpt = meta.excerpt ?? '';
    const html = sanitizeArticleHtml(marked.parse(body) as string);
    const wc = wordCountFromHtml(html);
    const now = new Date();

    const [post] = await db
      .insert(posts)
      .values({
        category,
        status: 'published',
        publishedAt: date,
        createdAt: now,
        updatedAt: now,
      })
      .returning({ id: posts.id });

    await db.insert(translations).values({
      postId: post.id,
      lang: 'ro',
      title,
      slug: slug || slugifyTitle(title),
      excerpt,
      html,
      sourceFilename: file,
      wordCount: wc,
      createdAt: now,
      updatedAt: now,
    });
  }
}

export async function isPostsSeeded() {
  const db = getDb();
  const row = await db.select({ id: posts.id }).from(posts).limit(1);
  return row.length > 0;
}