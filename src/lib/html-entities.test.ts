import { describe, expect, it } from 'vitest';
import { decodeHtmlEntities } from './html-entities';

describe('decodeHtmlEntities', () => {
  it('decodes named entities', () => {
    expect(decodeHtmlEntities('Moștenire &amp; succesiune')).toBe('Moștenire & succesiune');
    expect(decodeHtmlEntities('„ghilimele&quot;')).toBe('„ghilimele"');
  });

  it('decodes numeric entities', () => {
    expect(decodeHtmlEntities('§&#167; &#x00A7;')).toBe('§§ §');
  });

  it('leaves unknown entities intact', () => {
    expect(decodeHtmlEntities('&unknown;')).toBe('&unknown;');
  });
});
