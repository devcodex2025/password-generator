import { describe, expect, it } from 'vitest';
import { getEditorialCopy } from './editorial-i18n';

const LOCALES = ['en', 'uk', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'pl', 'vi'];

describe('editorial standards copy', () => {
  it('describes sourcing and corrections for every supported locale', () => {
    for (const locale of LOCALES) {
      const copy = getEditorialCopy(locale);
      expect(copy.title.trim().length, `${locale} title`).toBeGreaterThan(0);
      expect(copy.body.length, `${locale} body`).toBeGreaterThan(120);
      expect(copy.body, `${locale} sources`).toContain('NIST');
      expect(copy.contactPrompt.trim().length, `${locale} contact prompt`).toBeGreaterThan(0);
    }
  });

  it('falls back to English for unknown locales', () => {
    expect(getEditorialCopy('xx')).toEqual(getEditorialCopy('en'));
  });
});
