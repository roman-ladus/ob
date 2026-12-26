/** Prefix internal paths with Astro `BASE_URL` (GitHub Pages project pages). */
export function url(path: string): string {
  const base = import.meta.env.BASE_URL;
  const normalized = path.startsWith('/') ? path.slice(1) : path;
  return `${base}${normalized}`;
}

/** Prefix root-relative `src` / `href` values in stored HTML with `BASE_URL`. */
export function rewriteHtmlForBase(html: string): string {
  const base = import.meta.env.BASE_URL;
  if (!base || base === '/') return html;
  return html.replace(/\b(src|href)=(["'])\/(?!\/)/gi, `$1=$2${base}`);
}
