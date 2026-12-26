import { describe, expect, it } from 'vitest';
import { readingMinutes } from './posts';
import { wordCountFromHtml } from './word-count';

describe('wordCountFromHtml', () => {
  it('strips tags and counts words', () => {
    expect(wordCountFromHtml('<p>Unu doi trei</p><p>patru</p>')).toBe(4);
  });
});

describe('readingMinutes', () => {
  it('divides by 200, rounds up, minimum 1', () => {
    expect(readingMinutes(1)).toBe(1);
    expect(readingMinutes(200)).toBe(1);
    expect(readingMinutes(201)).toBe(2);
    expect(readingMinutes(456)).toBe(3);
  });
});
