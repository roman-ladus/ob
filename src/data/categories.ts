export const BLOG_CATEGORIES = [
  'Familie',
  'Succesiuni',
  'Imobiliare',
  'Muncă',
  'Afaceri',
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];