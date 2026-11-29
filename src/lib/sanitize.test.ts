import { describe, expect, it } from 'vitest';
import { sanitizeArticleHtml } from './sanitize';

describe('sanitizeArticleHtml', () => {
  it('strips script tags', () => {
    const out = sanitizeArticleHtml('<p>Hi</p><script>alert(1)</script>');
    expect(out).not.toContain('script');
    expect(out).toContain('<p>Hi</p>');
  });

  it('strips onclick', () => {
    const out = sanitizeArticleHtml('<p onclick="evil()">x</p>');
    expect(out).not.toContain('onclick');
  });

  it('adds rel on external links', () => {
    const out = sanitizeArticleHtml('<a href="https://example.com">x</a>', 'localhost');
    expect(out).toContain('noopener');
    expect(out).toContain('target="_blank"');
  });
});
