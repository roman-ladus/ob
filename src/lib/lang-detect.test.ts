import { describe, expect, it } from 'vitest';
import { detectLanguage } from './lang-detect';

describe('detectLanguage', () => {
  it('detects Russian from Cyrillic', () => {
    expect(detectLanguage('Это статья о наследстве в Молдове.')).toBe('ru');
  });

  it('detects Romanian', () => {
    expect(detectLanguage('Moștenitorii trebuie să accepte în termen.')).toBe('ro');
  });

  it('defaults to English', () => {
    expect(detectLanguage('This is a short legal note about contracts.')).toBe('en');
  });
});
