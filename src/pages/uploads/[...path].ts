import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from '../../db/client';

const ROOT = path.join(DATA_DIR, 'uploads');

export const GET: APIRoute = async ({ params }) => {
  const parts = params.path?.split('/') ?? [];
  if (!parts.length || parts.some((p) => p === '..' || p === '.')) {
    return new Response('Not found', { status: 404 });
  }
  const file = path.join(ROOT, ...parts);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    return new Response('Not found', { status: 404 });
  }
  const ext = path.extname(file).toLowerCase();
  const type =
    ext === '.webp'
      ? 'image/webp'
      : ext === '.png'
        ? 'image/png'
        : ext === '.jpg' || ext === '.jpeg'
          ? 'image/jpeg'
          : 'application/octet-stream';
  const data = fs.readFileSync(file);
  return new Response(data, {
    headers: {
      'Content-Type': type,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
