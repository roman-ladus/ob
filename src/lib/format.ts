const MONTHS = [
  'ianuarie',
  'februarie',
  'martie',
  'aprilie',
  'mai',
  'iunie',
  'iulie',
  'august',
  'septembrie',
  'octombrie',
  'noiembrie',
  'decembrie',
] as const;

export function formatDateRo(d: Date): string {
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** Reading time from word count (HTML stripped), minimum 2 minutes. */
export function readingMinutes(text: string): number {
  const plain = text.replace(/<[^>]+>/g, ' ');
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / 200));
}

export function canonicalUrl(path: string): string {
  const site = import.meta.env.SITE;
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${site}${base}${p === '/' ? '/' : p}`;
}