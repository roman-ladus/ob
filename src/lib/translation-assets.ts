import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from '../db/client';

/** Image paths as stored in article HTML (`/uploads/...`). */
export function imagePathsInHtml(html: string): string[] {
  const out = new Set<string>();
  const re = /\bsrc=["'](\/uploads\/[^"']+)["']/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    out.add(m[1]);
  }
  return [...out];
}

export function deleteImagesOnlyIn(deletedHtml: string, otherHtmls: string[]) {
  const removed = new Set(imagePathsInHtml(deletedHtml));
  const stillUsed = new Set(otherHtmls.flatMap(imagePathsInHtml));
  for (const src of removed) {
    if (stillUsed.has(src)) continue;
    if (!src.startsWith('/uploads/')) continue;
    const rel = src.slice('/uploads/'.length);
    const file = path.join(DATA_DIR, 'uploads', rel);
    if (fs.existsSync(file)) {
      try {
        fs.unlinkSync(file);
      } catch {
        /* ignore */
      }
    }
  }
}