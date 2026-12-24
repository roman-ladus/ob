import { describe, expect, it } from 'vitest';
import { coverPublicPath, coverSrcSet } from './cover-image';

describe('cover paths', () => {
  it('builds upload URLs', () => {
    expect(coverPublicPath(3, 'abc', 1280)).toBe('/uploads/3/cover-abc-1280.webp');
    expect(coverSrcSet(3, 'abc')).toContain('640w');
    expect(coverSrcSet(3, 'abc')).toContain('1920w');
  });
});