import { describe, expect, it } from 'vitest';
import { getAffiliateStrings } from './affiliate-i18n';
import { getComparisonMethodologyCopy } from './comparison-methodology-i18n';

const LOCALES = ['en', 'uk', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'pl', 'vi'];

describe('comparison methodology copy', () => {
  it('covers every supported locale with the review date and criteria', () => {
    for (const locale of LOCALES) {
      const copy = getComparisonMethodologyCopy(locale);
      expect(copy.title.trim().length, `${locale} title`).toBeGreaterThan(0);
      expect(copy.body, `${locale} body`).toContain('2026-12-28');
      expect(copy.body.length, `${locale} body`).toBeGreaterThan(120);
      expect(copy.updated, `${locale} updated`).toContain('2026-12-28');
      expect(copy.author, `${locale} author`).toContain('GeneratePasswordTo Editorial Team');
      expect(copy.editorialLink.trim().length, `${locale} editorial link`).toBeGreaterThan(0);
    }
  });

  it('does not claim hands-on testing in the English intro', () => {
    const strings = getAffiliateStrings('en');
    expect(strings.pageIntro).not.toMatch(/we tested/i);
    expect(strings.pageIntro).toContain('2026-12-28');
  });
});
