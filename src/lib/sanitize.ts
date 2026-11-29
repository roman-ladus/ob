import sanitizeHtml from 'sanitize-html';

const allowedTags = [
  'p',
  'h2',
  'h3',
  'h4',
  'ul',
  'ol',
  'li',
  'strong',
  'em',
  'a',
  'blockquote',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'img',
  'br',
];

export function sanitizeArticleHtml(html: string, siteHost?: string): string {
  return sanitizeHtml(html, {
    allowedTags,
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height', 'loading'],
    },
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href ?? '';
        const external =
          /^https?:\/\//i.test(href) &&
          (!siteHost || !href.includes(siteHost));
        return {
          tagName,
          attribs: {
            ...attribs,
            ...(external
              ? { target: '_blank', rel: 'noopener noreferrer' }
              : {}),
          },
        };
      },
    },
  });
}