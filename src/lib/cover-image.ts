import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from '../db/client';

async function getSharp() {
  return (await import('sharp')).default;
}

const WIDTHS = [640, 1280, 1920] as const;
const OG_W = 1200;
const OG_H = 630;
const MIN_WIDTH = 1200;
const MAX_BYTES = 15 * 1024 * 1024;

const MIME_OK = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

export function postUploadDir(postId: number): string {
  return path.join(DATA_DIR, 'uploads', String(postId));
}

export function coverPublicPath(postId: number, hash: string, width: number): string {
  return `/uploads/${postId}/cover-${hash}-${width}.webp`;
}

export function coverOgPublicPath(postId: number, hash: string): string {
  return `/uploads/${postId}/cover-${hash}-og.jpg`;
}

export function coverFilesForHash(postId: number, hash: string): string[] {
  const dir = postUploadDir(postId);
  const names = WIDTHS.map((w) => `cover-${hash}-${w}.webp`);
  names.push(`cover-${hash}-og.jpg`);
  return names.map((n) => path.join(dir, n));
}

export function deleteCoverFiles(postId: number, hash: string | null | undefined) {
  if (!hash) return;
  for (const file of coverFilesForHash(postId, hash)) {
    try {
      fs.unlinkSync(file);
    } catch {
      /* already gone */
    }
  }
}

function hashBuffer(buf: Buffer): string {
  return createHash('sha256').update(buf).digest('hex').slice(0, 12);
}

export type ProcessedCover = {
  hash: string;
  width: number;
  height: number;
};

export async function processCoverBuffer(
  input: Buffer,
  postId: number,
  opts?: { replaceHash?: string | null },
): Promise<ProcessedCover> {
  if (input.length > MAX_BYTES) {
    throw new Error('Fișierul este prea mare (max. 15 MB).');
  }

  const sharp = await getSharp();
  let pipeline = sharp(input, { failOn: 'none' }).rotate();
  const meta = await pipeline.metadata();
  const w = meta.width ?? 0;
  if (w < MIN_WIDTH) {
    throw new Error(
      'Imaginea trebuie să aibă cel puțin 1200 px lățime (după rotirea EXIF).',
    );
  }

  const hash = hashBuffer(input);
  const dir = postUploadDir(postId);
  fs.mkdirSync(dir, { recursive: true });

  if (opts?.replaceHash && opts.replaceHash !== hash) {
    deleteCoverFiles(postId, opts.replaceHash);
  }

  const srgb = sharp(input, { failOn: 'none' }).rotate().toColorspace('srgb');

  for (const width of WIDTHS) {
    const out = await srgb
      .clone()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer({ resolveWithObject: true });
    fs.writeFileSync(path.join(dir, `cover-${hash}-${width}.webp`), out.data);
  }

  const og = await srgb
    .clone()
    .resize(OG_W, OG_H, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  fs.writeFileSync(path.join(dir, `cover-${hash}-og.jpg`), og);

  const full = await srgb.clone().resize({ width: 1920, withoutEnlargement: true }).metadata();

  return {
    hash,
    width: full.width ?? w,
    height: full.height ?? meta.height ?? 0,
  };
}

export async function processCoverFromPath(
  filePath: string,
  postId: number,
  opts?: { replaceHash?: string | null },
): Promise<ProcessedCover> {
  const buf = fs.readFileSync(filePath);
  return processCoverBuffer(buf, postId, opts);
}

export function assertCoverMime(mime: string, filename: string): boolean {
  if (MIME_OK.has(mime)) return true;
  return /\.(jpe?g|png|webp|heic|heif)$/i.test(filename);
}

export function coverSrcSet(postId: number, hash: string): string {
  return WIDTHS.map((w) => `${coverPublicPath(postId, hash, w)} ${w}w`).join(', ');
}

export const COVER_WIDTHS = WIDTHS;