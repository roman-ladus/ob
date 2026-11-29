const RO_MAP: Record<string, string> = {
  ă: 'a',
  â: 'a',
  î: 'i',
  ș: 's',
  ț: 't',
  Ă: 'a',
  Â: 'a',
  Î: 'i',
  Ș: 's',
  Ț: 't',
};

/** Basic Cyrillic → Latin for RU slugs. */
const CYR: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'e',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'sch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
};

export function slugifyTitle(title: string, maxLen = 80): string {
  let s = title.trim();
  for (const [from, to] of Object.entries(RO_MAP)) {
    s = s.split(from).join(to);
  }
  s = s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split('')
    .map((ch) => CYR[ch.toLowerCase()] ?? ch)
    .join('');
  s = s.toLowerCase();
  s = s.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return (s || 'articol').slice(0, maxLen);
}
