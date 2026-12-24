import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import mammoth from 'mammoth';
import sharp from 'sharp';
import { DATA_DIR } from '../db/client';
import { sanitizeArticleHtml } from './sanitize';
import { slugifyTitle } from './slug';
import { detectLanguage } from './lang-detect';
import { decodeHtmlEntities } from './html-entities';

export type DocxConversion = {
  title: string;
  excerpt: string;
  html: string;
  wordCount: number;
  readingMinutes: number;
  detectedLang: 'ro' | 'ru' | 'en';
  slug: string;
  warnings: string[];
  firstImageSrc: string | null;
};

const STYLE_MAP = [
  "p[style-name='Title'] => h1:fresh",
  "p[style-name='Heading 1'] => h2:fresh",
  "p[style-name='Heading 2'] => h2:fresh",
  "p[style-name='Heading 3'] => h3:fresh",
  "p[style-name='Quote'] => blockquote:fresh",
  "p[style-name='Intense Quote'] => blockquote:fresh",
];

/** Light HTML cleanup before sanitise. */
function cleanHtml(html: string): string {
  return html
    .replace(/<p>\s*<\/p>/gi, '')
    .replace(/\sstyle="[^"]*"/gi, '');
}

function extractTitleAndBody(html: string): { title: string; body: string } {
  let body = html;
  const h1 = body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  let title = '';
  if (h1) {
    title = h1[1].replace(/<[^>]+>/g, '').trim();
    body = body.replace(h1[0], '');
  }
  return { title, body: cleanHtml(body) };
}

function firstParagraphText(html: string): string {
  const m = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  if (!m) return '';
  return m[1].replace(/<[^>]+>/g, '').trim();
}

function excerptFromText(text: string, max = 220): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return `${(sp > 40 ? cut.slice(0, sp) : cut).trim()}…`;
}

function wordCount(html: string): number {
  const plain = html.replace(/<[^>]+>/g, ' ');
  return plain.split(/\s+/).filter(Boolean).length;
}

export async function convertDocxBuffer(
  buffer: Buffer,
  postId: number,
  siteHost: string,
  filename: string,
): Promise<DocxConversion> {
  const warnings: string[] = [];
  const uploadDir = path.join(DATA_DIR, 'uploads', String(postId));
  fs.mkdirSync(uploadDir, { recursive: true });

  let imagesResized = false;
  let firstImageSrc: string | null = null;

  const result = await mammoth.convertToHtml(
    { buffer },
    {
      styleMap: STYLE_MAP,
      convertImage: mammoth.images.imgElement(async (image) => {
        const data = await image.read();
        const webp = await sharp(data)
          .resize({ width: 1600, withoutEnlargement: true })
          .webp({ quality: 85 })
          .toBuffer();
        const name = `${randomUUID()}.webp`;
        fs.writeFileSync(path.join(uploadDir, name), webp);
        imagesResized = true;
        const src = `/uploads/${postId}/${name}`;
        if (!firstImageSrc) firstImageSrc = src;
        const alt = image.altText ?? '';
        return { src, alt };
      }),
    },
  );

  if (result.messages.length) {
    const unknown = result.messages.filter((m) => m.type === 'warning');
    if (unknown.length) {
      warnings.push(
        'Unele stiluri Word necunoscute au fost transformate în text normal.',
      );
    }
  }

  let { title, body } = extractTitleAndBody(result.value);
  if (!title) {
    const h2 = body.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i);
    if (h2) {
      title = h2[1].replace(/<[^>]+>/g, '').trim();
      body = body.replace(h2[0], '');
    }
  }
  if (!title) {
    const para = firstParagraphText(body);
    if (para && para.length < 120) title = para;
  }
  if (!title) {
    title = filename.replace(/\.docx$/i, '').replace(/[-_]+/g, ' ');
    warnings.push('Nu am găsit un titlu clar în document — verificați și editați titlul.');
  }
  title = decodeHtmlEntities(title);
  if (title.length > 110) {
    warnings.push('Titlul este foarte lung (peste 110 de caractere).');
  }

  const plainForLang = `${title} ${body}`;
  const detectedLang = detectLanguage(plainForLang);
  const wc = wordCount(body);
  if (wc < 150) {
    warnings.push('Documentul este foarte scurt (sub 150 de cuvinte).');
  }
  if (imagesResized) {
    warnings.push('Imaginile au fost redimensionate și optimizate pentru web.');
  }

  const fp = firstParagraphText(body);
  const excerpt = decodeHtmlEntities(excerptFromText(fp || title));
  const html = sanitizeArticleHtml(body, siteHost);
  const readingMinutes = Math.max(1, Math.round(wc / 200));
  const slug = slugifyTitle(title);

  return {
    title,
    excerpt,
    html,
    wordCount: wc,
    readingMinutes,
    detectedLang,
    slug,
    warnings,
    firstImageSrc,
  };
}