/** Count words in converted article HTML (tags stripped). */
export function wordCountFromHtml(html: string): number {
  const plain = html.replace(/<[^>]+>/g, ' ');
  return plain.split(/\s+/).filter(Boolean).length;
}
