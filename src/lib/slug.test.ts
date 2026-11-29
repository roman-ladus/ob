import { describe, expect, it } from 'vitest';
import { slugifyTitle } from './slug';

describe('slugifyTitle', () => {
  it('transliterates Romanian diacritics', () => {
    expect(slugifyTitle('Moștenirea în șase luni')).toBe('mostenirea-in-sase-luni');
  });

  it('transliterates Cyrillic', () => {
    expect(slugifyTitle('Наследство')).toContain('nasled');
  });
});
