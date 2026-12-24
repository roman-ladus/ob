import { describe, expect, it } from 'vitest';
import { categoryLabel, isCategoryId, CATEGORY_IDS } from './categories-db';

describe('categoryLabel', () => {
  it('returns label for known ids', () => {
    expect(categoryLabel('contraventional', 'ro')).toBe('Drept contravențional');
    expect(categoryLabel('civil', 'en')).toBe('Civil law');
  });

  it('falls back to civil for unknown ids without throwing', () => {
    expect(categoryLabel('succesiuni', 'ro')).toBe('Drept civil');
    expect(categoryLabel('not-a-real-cat', 'en')).toBe('Civil law');
  });
});

describe('isCategoryId', () => {
  it('matches the eight practice categories', () => {
    expect(CATEGORY_IDS).toHaveLength(8);
    for (const id of CATEGORY_IDS) {
      expect(isCategoryId(id)).toBe(true);
    }
    expect(isCategoryId('succesiuni')).toBe(false);
  });
});